import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Card, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { deleteProduct, saveProduct } from "../../../actions";

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  const isNew = id === "nuevo";
  const [{ data: cats }, { data: groups }, productRes] = await Promise.all([
    supabase.from("categories").select("id, name_es").order("sort"),
    supabase.from("modifier_groups").select("id, name_es").order("sort"),
    isNew ? Promise.resolve({ data: null }) : supabase.from("products").select("*, product_sizes(*), product_modifier_groups(group_id)").eq("id", id).maybeSingle(),
  ]);
  const p = productRes.data;
  if (!isNew && !p) notFound();
  const sizes = p ? [...p.product_sizes].sort((a: { sort: number }, b: { sort: number }) => a.sort - b.sort) : [{ label: "12 oz" }, { label: "16 oz" }];
  const linked = new Set<string>(p ? p.product_modifier_groups.map((x: { group_id: string }) => x.group_id) : (groups ?? []).map((g) => g.id));

  return (
    <>
      <Link href="/admin/menu" className="text-sm text-cocoa hover:underline">← Menú</Link>
      <PageTitle>{isNew ? "Nuevo producto" : p.name}</PageTitle>
      <form action={saveProduct} className="grid max-w-4xl gap-4 lg:grid-cols-2">
        {!isNew && <input type="hidden" name="id" value={p.id} />}
        <Card className="space-y-4">
          <label className="block"><span className="label">Nombre</span><input name="name" required defaultValue={p?.name} className="field" /></label>
          <label className="block"><span className="label">Categoría</span>
            <select name="category_id" defaultValue={p?.category_id} className="field">
              {(cats ?? []).map((c) => <option key={c.id} value={c.id}>{c.name_es}</option>)}
            </select>
          </label>
          <label className="block"><span className="label">Descripción</span><textarea name="description_es" rows={3} defaultValue={p?.description_es ?? ""} className="field" /></label>
          <div><span className="label">Foto</span><ImageUpload name="image_url" defaultValue={p?.image_url} folder="productos" /></div>
        </Card>
        <Card className="space-y-4">
          <div>
            <span className="label">Tamaños y precios (MXN)</span>
            {[0, 1, 2, 3].map((i) => {
              const s = sizes[i] as { id?: string; label?: string; price_cents?: number } | undefined;
              return (
                <div key={i} className="mb-2 flex gap-2">
                  {s?.id && <input type="hidden" name={`size_id_${i}`} value={s.id} />}
                  <input name={`size_label_${i}`} defaultValue={s?.label ?? ""} placeholder="Tamaño" className="field !py-2" aria-label={`Tamaño ${i + 1}`} />
                  <input name={`size_price_${i}`} type="number" min="0" step="0.5" defaultValue={s?.price_cents != null ? s.price_cents / 100 : ""} placeholder="$" className="field !w-28 !py-2" aria-label={`Precio ${i + 1}`} />
                </div>
              );
            })}
            <p className="text-xs text-cocoa">Deja vacío el nombre para quitar un tamaño.</p>
          </div>
          <fieldset>
            <legend className="label">Opciones disponibles</legend>
            {(groups ?? []).map((g) => (
              <label key={g.id} className="mr-4 inline-flex items-center gap-2 text-sm"><input type="checkbox" name="groups" value={g.id} defaultChecked={linked.has(g.id)} /> {g.name_es}</label>
            ))}
          </fieldset>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" name="available" defaultChecked={p?.available ?? true} /> Disponible</label>
            <label className="flex items-center gap-2"><input type="checkbox" name="featured" defaultChecked={p?.featured ?? false} /> Destacado en inicio</label>
            <label className="flex items-center gap-2">Orden <input name="sort" type="number" defaultValue={p?.sort ?? 99} className="field !w-20 !py-1.5" /></label>
          </div>
          <button className="btn-ink w-full">Guardar</button>
        </Card>
      </form>
      {!isNew && (
        <form action={deleteProduct} className="mt-6">
          <input type="hidden" name="id" value={p.id} />
          <ConfirmButton message="¿Eliminar este producto del menú? Esta acción no se puede deshacer." className="text-sm text-red-700 underline">Eliminar producto</ConfirmButton>
        </form>
      )}
    </>
  );
}
