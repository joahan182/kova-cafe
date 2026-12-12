import "server-only";
import { getProductsByIds, getSettings } from "./data";
import { sendOrderEmails } from "./email";
import { createPreference, getPayment } from "./mercadopago";
import { discountFor, priceLine, PricingError, totals, type DiscountRule } from "./pricing";
import { supabaseAdmin } from "./supabase/server";
import type { Order, PaymentStatus } from "./types";
import type { CheckoutInput } from "./validation";

export class CheckoutError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

export async function findDiscount(code: string | undefined): Promise<DiscountRule | null> {
  if (!code) return null;
  const { data } = await supabaseAdmin().from("discount_codes").select("*").eq("code", code).maybeSingle();
  return (data as DiscountRule) ?? null;
}

/** Creates a pending order from trusted prices and returns the Mercado Pago checkout URL. */
export async function createCheckout(input: CheckoutInput) {
  const settings = await getSettings();
  if (!settings.ordering_open) throw new CheckoutError("Por ahora no estamos recibiendo pedidos en línea.", 409);
  if (input.fulfillment === "pickup" && !settings.pickup_enabled)
    throw new CheckoutError("Recoger en tienda no está disponible.");
  if (input.fulfillment === "delivery" && !settings.delivery_enabled)
    throw new CheckoutError("Entrega a domicilio no está disponible.");

  const products = await getProductsByIds([...new Set(input.items.map((i) => i.productId))]);
  let lines;
  try {
    lines = input.items.map((sel) => {
      const product = products.get(sel.productId);
      if (!product) throw new PricingError("Un producto de tu carrito ya no existe. Actualiza tu carrito.");
      return priceLine(product, sel);
    });
  } catch (e) {
    if (e instanceof PricingError) throw new CheckoutError(e.message);
    throw e;
  }

  const subtotal = lines.reduce((s, l) => s + l.lineTotalCents, 0);
  const rule = await findDiscount(input.discountCode);
  const discount = discountFor(rule, subtotal);
  if (input.discountCode && discount === 0) throw new CheckoutError("Código de descuento no válido.");
  const isDelivery = input.fulfillment === "delivery";
  if (isDelivery && subtotal < settings.delivery_min_cents)
    throw new CheckoutError("El pedido no alcanza el mínimo para entrega a domicilio.");
  const t = totals(subtotal, discount, isDelivery ? settings.delivery_fee_cents : 0);
  if (t.total < 100) throw new CheckoutError("Total inválido.");

  const db = supabaseAdmin();
  const { data: order, error } = await db
    .from("orders")
    .insert({
      customer_name: input.customer.name,
      customer_email: input.customer.email,
      customer_phone: input.customer.phone,
      fulfillment: input.fulfillment,
      delivery_address: isDelivery ? input.address : null,
      notes: input.notes || null,
      subtotal_cents: t.subtotal,
      discount_cents: t.discount,
      delivery_fee_cents: t.deliveryFee,
      total_cents: t.total,
      discount_code: discount > 0 ? rule!.code : null,
    })
    .select("id, order_number, public_token")
    .single();
  if (error || !order) throw new Error(`No se pudo crear el pedido: ${error?.message}`);

  const { error: itemsError } = await db.from("order_items").insert(
    lines.map((l) => ({
      order_id: order.id,
      product_id: l.product.id,
      product_name: l.product.name,
      size_label: l.sizeLabel,
      unit_price_cents: l.unitPriceCents,
      quantity: l.quantity,
      modifiers: l.modifiers,
      instructions: l.instructions,
      line_total_cents: l.lineTotalCents,
    })),
  );
  if (itemsError) {
    await db.from("orders").delete().eq("id", order.id);
    throw new Error(`No se pudo guardar el pedido: ${itemsError.message}`);
  }

  const summary = lines.map((l) => `${l.quantity}x ${l.product.name} ${l.sizeLabel}`).join(", ");
  const pref = await createPreference({
    orderId: order.id,
    orderNumber: order.order_number,
    token: order.public_token,
    totalCents: t.total,
    summary,
    payer: { name: input.customer.name, email: input.customer.email },
  });
  await db.from("orders").update({ mp_preference_id: pref.id }).eq("id", order.id);
  if (!pref.init_point) throw new Error("Mercado Pago no devolvió un enlace de pago");
  return { orderId: order.id, token: order.public_token, checkoutUrl: pref.init_point };
}

const MP_STATUS: Record<string, PaymentStatus> = {
  approved: "approved",
  authorized: "in_process",
  pending: "pending",
  in_process: "in_process",
  in_mediation: "in_process",
  rejected: "rejected",
  cancelled: "cancelled",
  refunded: "refunded",
  charged_back: "charged_back",
};

/**
 * Fetches a payment from Mercado Pago (the source of truth) and applies it to
 * its order. Safe to call repeatedly: the database function is idempotent.
 */
export async function syncPayment(paymentId: string, expectedOrderId?: string) {
  const payment = await getPayment(paymentId);
  const orderId = payment.external_reference;
  if (!orderId) return { ignored: "no external_reference" };
  if (expectedOrderId && orderId !== expectedOrderId) return { ignored: "order mismatch" };
  if (payment.currency_id && payment.currency_id !== "MXN") throw new Error(`Unexpected currency ${payment.currency_id}`);

  const status = MP_STATUS[payment.status ?? ""] ?? "pending";
  const amountCents = Math.round((payment.transaction_amount ?? 0) * 100);
  const db = supabaseAdmin();

  await db.from("payment_events").insert({
    provider: "mercadopago",
    provider_payment_id: String(payment.id),
    status: payment.status ?? "unknown",
    order_id: orderId,
    payload: {
      id: payment.id,
      status: payment.status,
      status_detail: payment.status_detail,
      transaction_amount: payment.transaction_amount,
      currency_id: payment.currency_id,
      payment_method_id: payment.payment_method_id,
      date_approved: payment.date_approved,
      live_mode: payment.live_mode,
    },
  });

  const { data: newlyPaid, error } = await db.rpc("apply_payment", {
    p_order_id: orderId,
    p_payment_id: String(payment.id),
    p_status: status,
    p_amount_cents: amountCents,
  });
  if (error) throw new Error(`apply_payment failed: ${error.message}`);

  if (newlyPaid) await sendConfirmation(orderId);
  return { orderId, status };
}

async function sendConfirmation(orderId: string) {
  const db = supabaseAdmin();
  const { data: order } = await db.from("orders").select("*, order_items(*)").eq("id", orderId).single();
  if (!order || order.confirmation_email_sent_at) return;
  const settings = await getSettings();
  try {
    const ok = await sendOrderEmails(order as Order, settings.notification_email);
    if (ok) await db.from("orders").update({ confirmation_email_sent_at: new Date().toISOString() }).eq("id", orderId);
  } catch (e) {
    console.error("[email] order confirmation failed", orderId, e);
  }
}

/** Order lookup for the customer confirmation page (requires the order's secret token). */
export async function getOrderForCustomer(id: string, token: string): Promise<Order | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f]{48}$/i.test(token)) return null;
  const { data } = await supabaseAdmin()
    .from("orders")
    .select("*, order_items(*)")
    .eq("id", id)
    .eq("public_token", token)
    .maybeSingle();
  return (data as Order) ?? null;
}
