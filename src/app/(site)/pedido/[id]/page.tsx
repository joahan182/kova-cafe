import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { OrderLive } from "@/components/cart/OrderLive";
import { hasPayments, hasServiceRole } from "@/lib/env";
import { formatDateTime, formatMXN } from "@/lib/format";
import { getOrderForCustomer, syncPayment } from "@/lib/orders";

export const metadata: Metadata = { title: "Tu pedido", robots: { index: false } };

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (!hasServiceRole()) notFound();
  const { id } = await params;
  const sp = await searchParams;
  const token = typeof sp.t === "string" ? sp.t : "";
  let order = await getOrderForCustomer(id, token);
  if (!order) notFound();

  // Mercado Pago appends payment_id when redirecting back. We never trust the
  // query string's status: we re-fetch the payment from Mercado Pago's API.
  const paymentId = typeof sp.payment_id === "string" ? sp.payment_id : null;
  if (hasPayments() && paymentId && /^\d+$/.test(paymentId) && order.payment_status !== "approved") {
    try {
      await syncPayment(paymentId, order.id);
      order = (await getOrderForCustomer(id, token)) ?? order;
    } catch (e) {
      console.error("[order-page] payment sync failed", e);
    }
  }

  return (
    <section className="paper min-h-screen pt-32 pb-24">
      <div className="mx-auto max-w-2xl px-5 sm:px-8">
        <OrderLive id={order.id} token={token} initialStatus={order.status} initialPayment={order.payment_status} />
        <div className="mt-10 rounded-3xl border border-ink/10 bg-white/50 p-6 sm:p-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-3xl text-ink">Pedido #{order.order_number}</h2>
            <p className="text-sm text-cocoa">{formatDateTime(order.created_at)}</p>
          </div>
          <p className="mt-1 text-sm text-cocoa">{order.fulfillment === "pickup" ? "Recoger en tienda" : `Entrega: ${order.delivery_address}`}</p>
          <ul className="mt-5 divide-y divide-ink/10">
            {order.order_items?.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 py-3 text-sm">
                <span>
                  <span className="font-semibold">{i.quantity}× {i.product_name}</span> · {i.size_label}
                  {i.modifiers.length > 0 && <span className="block text-cocoa">{i.modifiers.map((m) => m.option).join(" · ")}</span>}
                </span>
                <span>{formatMXN(i.line_total_cents)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1 border-t border-ink/10 pt-4 text-sm">
            {order.discount_cents > 0 && <div className="flex justify-between"><dt>Descuento</dt><dd>−{formatMXN(order.discount_cents)}</dd></div>}
            {order.delivery_fee_cents > 0 && <div className="flex justify-between"><dt>Envío</dt><dd>{formatMXN(order.delivery_fee_cents)}</dd></div>}
            <div className="flex justify-between text-xl font-semibold text-ink"><dt>Total</dt><dd>{formatMXN(order.total_cents)} MXN</dd></div>
          </dl>
        </div>
        <div className="mt-8 text-center">
          <Link href="/menu" className="btn-ink">Volver al menú</Link>
        </div>
      </div>
    </section>
  );
}
