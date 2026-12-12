import Link from "next/link";
import { AutoRefresh } from "@/components/admin/AutoRefresh";
import { Card, PageTitle, PaymentPill, StatusPill } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { formatDateTime, formatMXN } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { setOrderStatus } from "../actions";

const FILTERS: [string, string, OrderStatus[] | null][] = [
  ["activos", "Activos", ["received", "accepted", "preparing", "ready"]],
  ["completados", "Completados", ["completed"]],
  ["cancelados", "Cancelados", ["cancelled", "rejected"]],
  ["sin-pago", "Sin pagar", ["pending_payment"]],
  ["todos", "Todos", null],
];

const NEXT: Partial<Record<OrderStatus, [OrderStatus, string]>> = {
  received: ["accepted", "Aceptar"],
  accepted: ["preparing", "Preparar"],
  preparing: ["ready", "Marcar listo"],
  ready: ["completed", "Entregado"],
};

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { supabase } = await requireAdmin();
  const { f = "activos" } = await searchParams;
  const filter = FILTERS.find(([k]) => k === f) ?? FILTERS[0];
  let q = supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(100);
  if (filter[2]) q = q.in("status", filter[2]);
  const { data } = await q;
  const orders = (data ?? []) as Order[];
  const { count: newCount } = await supabase.from("orders").select("id", { count: "exact", head: true }).eq("status", "received");

  return (
    <>
      <AutoRefresh newCount={newCount ?? 0} />
      <PageTitle sub="Se actualiza solo cada 15 segundos. Suena una alerta cuando llega un pedido pagado.">Pedidos</PageTitle>
      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map(([k, label]) => (
          <Link key={k} href={`/admin?f=${k}`} className={`rounded-full px-4 py-2 text-sm ${k === filter[0] ? "bg-ink text-cream" : "bg-white ring-1 ring-ink/10"}`}>
            {label}
            {k === "activos" && newCount ? <span className="ml-2 rounded-full bg-amber-400 px-2 text-xs text-ink">{newCount}</span> : null}
          </Link>
        ))}
      </div>

      {orders.length === 0 ? (
        <Card className="text-center text-cocoa">No hay pedidos aquí.</Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
          {orders.map((o) => {
            const next = NEXT[o.status];
            return (
              <Card key={o.id} className={o.status === "received" ? "ring-2 ring-amber-400" : ""}>
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/admin/pedidos/${o.id}`} className="hover:underline">
                    <p className="font-display text-2xl">#{o.order_number} · {o.customer_name}</p>
                    <p className="text-xs text-cocoa">{formatDateTime(o.created_at)} · {o.fulfillment === "pickup" ? "Recoger" : "Domicilio"}</p>
                  </Link>
                  <p className="font-semibold">{formatMXN(o.total_cents)}</p>
                </div>
                <div className="mt-2 flex gap-2"><StatusPill status={o.status} /><PaymentPill status={o.payment_status} /></div>
                <ul className="mt-3 space-y-1 text-sm">
                  {o.order_items?.map((i) => (
                    <li key={i.id}>
                      <b>{i.quantity}×</b> {i.product_name} {i.size_label}
                      {i.modifiers.length > 0 && <span className="text-cocoa"> · {i.modifiers.map((m) => m.option).join(", ")}</span>}
                      {i.instructions && <span className="block pl-5 text-xs text-amber-800">“{i.instructions}”</span>}
                    </li>
                  ))}
                </ul>
                {o.notes && <p className="mt-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-900">Nota: {o.notes}</p>}
                {o.payment_status === "approved" && (next || o.status === "received") && (
                  <div className="mt-4 flex gap-2">
                    {next && (
                      <form action={setOrderStatus} className="flex-1">
                        <input type="hidden" name="id" value={o.id} />
                        <input type="hidden" name="status" value={next[0]} />
                        <button className="w-full rounded-xl bg-ink py-3 text-sm font-semibold text-cream hover:bg-bean">{next[1]}</button>
                      </form>
                    )}
                    {o.status === "received" && (
                      <form action={setOrderStatus}>
                        <input type="hidden" name="id" value={o.id} />
                        <input type="hidden" name="status" value="rejected" />
                        <button className="rounded-xl px-4 py-3 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-50">Rechazar</button>
                      </form>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
