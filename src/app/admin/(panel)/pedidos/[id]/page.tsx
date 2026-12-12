import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, PageTitle, PaymentPill, StatusPill, STATUS_LABEL } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { formatDateTime, formatMXN, waLink } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { setOrderStatus } from "../../../actions";

const CHOICES: OrderStatus[] = ["accepted", "preparing", "ready", "completed", "cancelled", "rejected"];

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("orders").select("*, order_items(*), order_status_history(*)").eq("id", id).maybeSingle();
  if (!data) notFound();
  const o = data as Order & { order_status_history: { id: number; status: OrderStatus; created_at: string }[] };
  const paid = o.payment_status === "approved";

  return (
    <>
      <Link href="/admin" className="text-sm text-cocoa hover:underline">← Pedidos</Link>
      <PageTitle sub={formatDateTime(o.created_at)}>Pedido #{o.order_number}</PageTitle>
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <div className="flex gap-2"><StatusPill status={o.status} /><PaymentPill status={o.payment_status} /></div>
          <ul className="mt-4 divide-y divide-ink/10">
            {o.order_items?.map((i) => (
              <li key={i.id} className="flex justify-between gap-4 py-3">
                <span>
                  <b>{i.quantity}× {i.product_name}</b> · {i.size_label}
                  {i.modifiers.map((m) => (
                    <span key={m.option} className="block text-sm text-cocoa">+ {m.group}: {m.option}{m.price_cents ? ` (${formatMXN(m.price_cents)})` : ""}</span>
                  ))}
                  {i.instructions && <span className="block text-sm text-amber-800">“{i.instructions}”</span>}
                </span>
                <span>{formatMXN(i.line_total_cents)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1 border-t border-ink/10 pt-3 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMXN(o.subtotal_cents)}</dd></div>
            {o.discount_cents > 0 && <div className="flex justify-between"><dt>Descuento ({o.discount_code})</dt><dd>−{formatMXN(o.discount_cents)}</dd></div>}
            {o.delivery_fee_cents > 0 && <div className="flex justify-between"><dt>Envío</dt><dd>{formatMXN(o.delivery_fee_cents)}</dd></div>}
            <div className="flex justify-between text-lg font-semibold"><dt>Total</dt><dd>{formatMXN(o.total_cents)} MXN</dd></div>
          </dl>
          {o.notes && <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Nota del cliente: {o.notes}</p>}
        </Card>

        <div className="space-y-4">
          <Card>
            <h2 className="font-display text-2xl">Cliente</h2>
            <p className="mt-2 font-semibold">{o.customer_name}</p>
            <p className="text-sm"><a className="underline" href={`tel:${o.customer_phone}`}>{o.customer_phone}</a> · <a className="underline" href={waLink(o.customer_phone.length === 10 ? `52${o.customer_phone}` : o.customer_phone)} target="_blank" rel="noopener noreferrer">WhatsApp</a></p>
            <p className="text-sm"><a className="underline" href={`mailto:${o.customer_email}`}>{o.customer_email}</a></p>
            <p className="mt-2 text-sm">{o.fulfillment === "pickup" ? "Recoge en tienda" : `Domicilio: ${o.delivery_address}`}</p>
          </Card>
          <Card>
            <h2 className="font-display text-2xl">Cambiar estado</h2>
            {!paid && <p className="mt-2 text-sm text-cocoa">Este pedido no está pagado. Solo puede cancelarse.</p>}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {CHOICES.filter((s) => paid || s === "cancelled" || s === "rejected").map((s) => (
                <form key={s} action={setOrderStatus}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="status" value={s} />
                  <button disabled={o.status === s} className={`w-full rounded-xl py-2.5 text-sm font-semibold ring-1 disabled:opacity-40 ${s === "cancelled" || s === "rejected" ? "text-red-700 ring-red-200 hover:bg-red-50" : "ring-ink/15 hover:bg-ink hover:text-cream"}`}>
                    {STATUS_LABEL[s]}
                  </button>
                </form>
              ))}
            </div>
            {paid && <p className="mt-3 text-xs text-cocoa">Si cancelas o rechazas un pedido pagado, haz el reembolso desde tu cuenta de Mercado Pago (Actividad → pago #{o.mp_payment_id}). El sitio lo marcará como reembolsado automáticamente.</p>}
          </Card>
          <Card>
            <h2 className="font-display text-2xl">Pago</h2>
            <p className="mt-2 text-sm">Mercado Pago ID: {o.mp_payment_id ?? "—"}</p>
            {o.paid_at && <p className="text-sm">Pagado: {formatDateTime(o.paid_at)}</p>}
            <h3 className="mt-4 text-sm font-semibold">Historial</h3>
            <ul className="mt-1 text-xs text-cocoa">
              {[...o.order_status_history].sort((a, b) => a.id - b.id).map((h) => (
                <li key={h.id}>{formatDateTime(h.created_at)} — {STATUS_LABEL[h.status] ?? h.status}</li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  );
}
