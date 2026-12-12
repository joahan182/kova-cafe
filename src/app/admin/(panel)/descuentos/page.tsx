import { Card, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { dayKey, formatMXN } from "@/lib/format";
import { saveDiscount, toggleDiscount } from "../../actions";

export default async function Discounts() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("discount_codes").select("*").order("created_at", { ascending: false });
  return (
    <>
      <PageTitle sub="Los clientes escriben el código al pagar. El descuento se valida en el servidor.">Descuentos</PageTitle>
      <Card className="mb-6 max-w-3xl">
        <form action={saveDiscount} className="grid gap-3 sm:grid-cols-3">
          <label className="block"><span className="label">Código</span><input name="code" required placeholder="KOVA10" className="field uppercase" /></label>
          <label className="block"><span className="label">Tipo</span>
            <select name="kind" className="field"><option value="percent">Porcentaje (%)</option><option value="fixed">Monto fijo ($)</option></select>
          </label>
          <label className="block"><span className="label">Valor</span><input name="value" type="number" min="1" step="1" required className="field" /></label>
          <label className="block"><span className="label">Compra mínima ($)</span><input name="min_subtotal" type="number" min="0" className="field" /></label>
          <label className="block"><span className="label">Usos máximos</span><input name="max_uses" type="number" min="0" placeholder="Ilimitado" className="field" /></label>
          <div />
          <label className="block"><span className="label">Desde</span><input name="starts_at" type="date" className="field" /></label>
          <label className="block"><span className="label">Hasta</span><input name="ends_at" type="date" className="field" /></label>
          <div className="flex items-end"><button className="btn-ink w-full !py-3.5">Crear código</button></div>
        </form>
      </Card>
      <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-ink/10">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-left text-xs tracking-wider text-cocoa uppercase">
            <tr><th className="p-3">Código</th><th>Descuento</th><th>Mínimo</th><th>Usos</th><th>Vigencia</th><th></th></tr>
          </thead>
          <tbody>
            {(data ?? []).map((d) => (
              <tr key={d.id} className="border-t border-ink/5">
                <td className="p-3 font-mono font-semibold">{d.code}</td>
                <td>{d.kind === "percent" ? `${d.value}%` : formatMXN(d.value)}</td>
                <td>{d.min_subtotal_cents ? formatMXN(d.min_subtotal_cents) : "—"}</td>
                <td>{d.uses}{d.max_uses ? ` / ${d.max_uses}` : ""}</td>
                <td className="text-xs">{d.starts_at ? dayKey(d.starts_at) : "…"} → {d.ends_at ? dayKey(d.ends_at) : "…"}</td>
                <td className="p-3 text-right">
                  <form action={toggleDiscount}>
                    <input type="hidden" name="id" value={d.id} />
                    <input type="hidden" name="active" value={String(!d.active)} />
                    <button className={`rounded-full px-3 py-1 text-xs font-semibold ${d.active ? "bg-emerald-100 text-emerald-900" : "bg-stone-200"}`}>{d.active ? "Activo" : "Inactivo"}</button>
                  </form>
                </td>
              </tr>
            ))}
            {!data?.length && <tr><td colSpan={6} className="p-6 text-center text-cocoa">Aún no hay códigos.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}
