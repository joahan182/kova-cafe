import Image from "next/image";
import Link from "next/link";
import { Card, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { formatMXN } from "@/lib/format";
import { saveCategory, saveOption, toggleProduct } from "../../actions";

export default async function AdminMenu() {
  const { supabase } = await requireAdmin();
  const [{ data: cats }, { data: groups }] = await Promise.all([
    supabase.from("categories").select("id, name_es, sort, products(id, name, available, featured, image_url, sort, product_sizes(label, price_cents, sort))").order("sort"),
    supabase.from("modifier_groups").select("id, name_es, modifier_options(id, name_es, name_en, price_cents, available, sort)").order("sort"),
  ]);

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageTitle sub="Toca un producto para cambiar precio, foto o descripción.">Menú</PageTitle>
        <Link href="/admin/menu/nuevo" className="btn-ink !py-3">+ Nuevo producto</Link>
      </div>

      {(cats ?? []).map((c) => (
        <section key={c.id} className="mb-8">
          <h2 className="mb-3 text-sm font-semibold tracking-widest text-cocoa uppercase">{c.name_es}</h2>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {[...(c.products ?? [])].sort((a, b) => a.sort - b.sort).map((p) => (
              <Card key={p.id} className={`flex items-center gap-4 !p-3 ${p.available ? "" : "opacity-60"}`}>
                <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-stone-100">
                  {p.image_url && <Image src={p.image_url} alt="" fill sizes="56px" className="object-cover" />}
                </div>
                <Link href={`/admin/menu/${p.id}`} className="min-w-0 flex-1 hover:underline">
                  <p className="font-semibold">{p.name} {p.featured && <span className="text-xs text-caramel">★</span>}</p>
                  <p className="text-xs text-cocoa">
                    {[...(p.product_sizes ?? [])].sort((a, b) => a.sort - b.sort).map((s) => `${s.label} ${formatMXN(s.price_cents)}`).join(" · ")}
                  </p>
                </Link>
                <form action={toggleProduct}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="available" value={String(!p.available)} />
                  <button className={`rounded-full px-3 py-1.5 text-xs font-semibold ${p.available ? "bg-emerald-100 text-emerald-900" : "bg-stone-200 text-stone-700"}`}>
                    {p.available ? "Disponible" : "Agotado"}
                  </button>
                </form>
              </Card>
            ))}
          </div>
        </section>
      ))}

      <Card className="mb-8">
        <h2 className="font-display text-2xl">Nueva categoría</h2>
        <form action={saveCategory} className="mt-3 flex flex-wrap gap-2">
          <input name="name_es" required placeholder="Ej. Panadería" className="field max-w-xs" />
          <button className="btn-ink !py-3">Agregar</button>
        </form>
      </Card>

      <h2 className="font-display mb-3 text-3xl">Opciones y extras</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {(groups ?? []).map((g) => (
          <Card key={g.id}>
            <h3 className="font-semibold">{g.name_es}</h3>
            <ul className="mt-3 space-y-2">
              {[...(g.modifier_options ?? [])].sort((a, b) => a.sort - b.sort).map((o) => (
                <li key={o.id}>
                  <form action={saveOption} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={o.id} />
                    <input name="name_es" defaultValue={o.name_es} className="field !w-40 !py-2" aria-label="Nombre" />
                    <label className="flex items-center gap-1 text-sm">$<input name="price" type="number" min="0" step="0.5" defaultValue={o.price_cents / 100} className="field !w-20 !py-2" aria-label="Precio" /></label>
                    <label className="flex items-center gap-1 text-sm"><input type="checkbox" name="available" defaultChecked={o.available} /> Disponible</label>
                    <button className="rounded-lg px-3 py-2 text-sm font-semibold ring-1 ring-ink/15 hover:bg-ink hover:text-cream">Guardar</button>
                  </form>
                </li>
              ))}
            </ul>
            <form action={saveOption} className="mt-4 flex flex-wrap items-center gap-2 border-t border-ink/10 pt-4">
              <input type="hidden" name="group_id" value={g.id} />
              <input type="hidden" name="available" value="on" />
              <input name="name_es" required placeholder="Nueva opción" className="field !w-40 !py-2" />
              <label className="flex items-center gap-1 text-sm">$<input name="price" type="number" min="0" step="0.5" defaultValue={0} className="field !w-20 !py-2" /></label>
              <button className="rounded-lg bg-ink px-3 py-2 text-sm font-semibold text-cream">Agregar</button>
            </form>
          </Card>
        ))}
      </div>
    </>
  );
}
