import { SalesBars } from "@/components/admin/SalesBars";
import { Card, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { dayKey, formatMXN, monthKey } from "@/lib/format";

function reportWindow() {
  const now = new Date();
  return { now, since: new Date(now.getTime() - 400 * 86400000).toISOString() };
}

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export default async function Reports() {
  const { supabase } = await requireAdmin();
  const { now, since } = reportWindow();
  const { data } = await supabase
    .from("orders")
    .select("total_cents, paid_at, status, order_items(product_name, quantity, line_total_cents)")
    .eq("payment_status", "approved")
    .not("status", "in", "(cancelled,rejected)")
    .gte("paid_at", since)
    .order("paid_at", { ascending: false })
    .limit(10000);
  const orders = data ?? [];

  const today = dayKey(now);
  const thisMonth = monthKey(now);

  const days = Array.from({ length: 30 }, (_, i) => dayKey(new Date(now.getTime() - (29 - i) * 86400000)));
  const [cy, cm] = thisMonth.split("-").map(Number);
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(Date.UTC(cy, cm - 1 - 11 + i, 15));
    return d.toISOString().slice(0, 7);
  });
  const byDay = new Map(days.map((k) => [k, { cents: 0, orders: 0 }]));
  const byMonth = new Map(months.map((k) => [k, { cents: 0, orders: 0 }]));
  const products = new Map<string, { qty: number; cents: number }>();

  for (const o of orders) {
    if (!o.paid_at) continue;
    const d = byDay.get(dayKey(o.paid_at));
    if (d) { d.cents += o.total_cents; d.orders++; }
    const m = byMonth.get(monthKey(o.paid_at));
    if (m) {
      m.cents += o.total_cents; m.orders++;
      for (const it of o.order_items ?? []) {
        const p = products.get(it.product_name) ?? { qty: 0, cents: 0 };
        p.qty += it.quantity; p.cents += it.line_total_cents;
        products.set(it.product_name, p);
      }
    }
  }

  const t = byDay.get(today) ?? { cents: 0, orders: 0 };
  const mo = byMonth.get(thisMonth) ?? { cents: 0, orders: 0 };
  const avg = mo.orders ? Math.round(mo.cents / mo.orders) : 0;
  const dayLabel = (k: string) => `${Number(k.slice(8))} ${MONTHS[Number(k.slice(5, 7)) - 1]}`;
  const monthLabel = (k: string) => `${MONTHS[Number(k.slice(5, 7)) - 1]} ${k.slice(2, 4)}`;
  const top = [...products.entries()].sort((a, b) => b[1].qty - a[1].qty).slice(0, 10);

  return (
    <>
      <PageTitle sub="Solo pedidos pagados y no cancelados. Fechas en horario de Mexicali.">Reportes</PageTitle>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {[["Hoy", formatMXN(t.cents), `${t.orders} pedidos`], ["Este mes", formatMXN(mo.cents), `${mo.orders} pedidos`], ["Ticket promedio (mes)", formatMXN(avg), "por pedido"]].map(([l, v, s]) => (
          <Card key={l}><p className="text-xs font-semibold tracking-widest text-cocoa uppercase">{l}</p><p className="font-display mt-1 text-4xl">{v}</p><p className="text-sm text-stone-500">{s}</p></Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card><h2 className="font-display mb-4 text-2xl">Ventas diarias · últimos 30 días</h2>
          <SalesBars data={days.map((k) => ({ key: k, label: dayLabel(k), ...byDay.get(k)! }))} labelEvery={5} />
        </Card>
        <Card><h2 className="font-display mb-4 text-2xl">Ventas mensuales · últimos 12 meses</h2>
          <SalesBars data={months.map((k) => ({ key: k, label: monthLabel(k), ...byMonth.get(k)! }))} labelEvery={2} />
        </Card>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="font-display mb-3 text-2xl">Más vendidos (12 meses)</h2>
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-cocoa uppercase"><tr><th className="py-2">Producto</th><th className="text-right">Piezas</th><th className="text-right">Ventas</th></tr></thead>
            <tbody>{top.map(([n, p]) => <tr key={n} className="border-t border-ink/5"><td className="py-2">{n}</td><td className="text-right">{p.qty}</td><td className="text-right">{formatMXN(p.cents)}</td></tr>)}
              {!top.length && <tr><td colSpan={3} className="py-4 text-center text-cocoa">Sin ventas todavía.</td></tr>}</tbody>
          </table>
        </Card>
        <Card>
          <h2 className="font-display mb-3 text-2xl">Tabla por mes</h2>
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-cocoa uppercase"><tr><th className="py-2">Mes</th><th className="text-right">Pedidos</th><th className="text-right">Ventas</th></tr></thead>
            <tbody>{[...months].reverse().map((k) => <tr key={k} className="border-t border-ink/5"><td className="py-2">{monthLabel(k)}</td><td className="text-right">{byMonth.get(k)!.orders}</td><td className="text-right">{formatMXN(byMonth.get(k)!.cents)}</td></tr>)}</tbody>
          </table>
        </Card>
      </div>
    </>
  );
}
