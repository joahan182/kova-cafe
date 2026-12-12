import "server-only";
import { Resend } from "resend";
import { env, hasEmail } from "./env";
import { formatDateTime, formatMXN } from "./format";
import type { Order } from "./types";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function orderHtml(order: Order, heading: string) {
  const rows = (order.order_items ?? [])
    .map(
      (i) => `<tr><td style="padding:8px 0;border-bottom:1px solid #eadfcb">
        <strong>${i.quantity}× ${esc(i.product_name)}</strong> · ${esc(i.size_label)}<br/>
        <span style="color:#7a6a55;font-size:13px">${i.modifiers.map((m) => esc(m.option)).join(" · ")}${
          i.instructions ? `<br/>“${esc(i.instructions)}”` : ""
        }</span></td>
        <td style="padding:8px 0;border-bottom:1px solid #eadfcb;text-align:right">${formatMXN(i.line_total_cents)}</td></tr>`,
    )
    .join("");
  return `<!doctype html><html><body style="margin:0;background:#f5ecdc;font-family:Georgia,serif;color:#2a1f17">
  <div style="max-width:520px;margin:0 auto;padding:32px 24px">
    <p style="text-align:center;font-size:32px;color:#a87a2e;margin:0">Kova</p>
    <h1 style="font-size:22px;text-align:center;font-weight:normal">${esc(heading)}</h1>
    <p style="text-align:center;font-size:15px">Pedido <strong>#${order.order_number}</strong> · ${formatDateTime(order.created_at)}</p>
    <p style="text-align:center;font-size:14px">${order.fulfillment === "pickup" ? "Recoger en tienda" : `Entrega a domicilio: ${esc(order.delivery_address ?? "")}`}</p>
    <table style="width:100%;border-collapse:collapse;font-size:15px">${rows}
      ${order.discount_cents ? `<tr><td style="padding-top:8px">Descuento (${esc(order.discount_code ?? "")})</td><td style="text-align:right;padding-top:8px">−${formatMXN(order.discount_cents)}</td></tr>` : ""}
      ${order.delivery_fee_cents ? `<tr><td>Envío</td><td style="text-align:right">${formatMXN(order.delivery_fee_cents)}</td></tr>` : ""}
      <tr><td style="padding-top:12px;font-size:18px"><strong>Total</strong></td><td style="padding-top:12px;text-align:right;font-size:18px"><strong>${formatMXN(order.total_cents)} MXN</strong></td></tr>
    </table>
    ${order.notes ? `<p style="font-size:14px">Notas: ${esc(order.notes)}</p>` : ""}
    <p style="text-align:center;color:#7a6a55;font-size:13px;margin-top:32px">KOVA Café · Mexicali, B.C.</p>
  </div></body></html>`;
}

/** Sends the paid-order emails. Returns false when email is not configured or sending failed. */
export async function sendOrderEmails(order: Order, staffEmail: string | null): Promise<boolean> {
  if (!hasEmail()) return false;
  const resend = new Resend(env.resendKey);
  const customer = await resend.emails.send(
    {
      from: env.emailFrom,
      to: order.customer_email,
      subject: `KOVA Café · Pedido #${order.order_number} confirmado`,
      html: orderHtml(order, `¡Gracias, ${order.customer_name.split(" ")[0]}! Tu pago fue confirmado.`),
    },
    { idempotencyKey: `order-confirmed-${order.id}` },
  );
  if (staffEmail) {
    await resend.emails.send(
      {
        from: env.emailFrom,
        to: staffEmail,
        subject: `Nuevo pedido pagado #${order.order_number} · ${formatMXN(order.total_cents)}`,
        html: orderHtml(order, `Nuevo pedido de ${order.customer_name} · ${order.customer_phone}`),
      },
      { idempotencyKey: `order-staff-${order.id}` },
    );
  }
  return !customer.error;
}
