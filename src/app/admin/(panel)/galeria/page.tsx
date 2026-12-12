import Image from "next/image";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Card, PageTitle } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin";
import { addGalleryItem, updateGalleryItem } from "../../actions";

const COLLECTIONS = [["cafe", "Café"], ["temporada", "Temporada"], ["novedades", "Novedades"]];

export default async function GalleryAdmin() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("gallery_items").select("*").order("sort");
  return (
    <>
      <PageTitle sub="Sube fotos de tu Instagram o del café. Aparecen en Inicio y en Galería sin tocar código.">Galería</PageTitle>
      <Card className="mb-6 max-w-2xl">
        <form action={addGalleryItem} className="space-y-3">
          <ImageUpload name="image_url" folder="galeria" />
          <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
            <input name="alt_es" placeholder="Descripción de la foto (para accesibilidad)" className="field" />
            <select name="collection" className="field">{COLLECTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
            <button className="btn-ink !py-3">Agregar</button>
          </div>
        </form>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {(data ?? []).map((g) => (
          <Card key={g.id} className="!p-3">
            <div className="relative aspect-[3/4] overflow-hidden rounded-xl bg-stone-100">
              <Image src={g.image_url} alt={g.alt_es} fill sizes="300px" className={`object-cover ${g.active ? "" : "opacity-40"}`} />
            </div>
            <form action={updateGalleryItem} className="mt-3 space-y-2 text-sm">
              <input type="hidden" name="id" value={g.id} />
              <input name="alt_es" defaultValue={g.alt_es} className="field !py-2" aria-label="Descripción" />
              <div className="flex gap-2">
                <select name="collection" defaultValue={g.collection} className="field !py-2">{COLLECTIONS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
                <input name="sort" type="number" defaultValue={g.sort} className="field !w-20 !py-2" aria-label="Orden" />
              </div>
              <label className="flex items-center gap-2"><input type="checkbox" name="active" defaultChecked={g.active} /> Visible</label>
              <div className="flex gap-2">
                <button className="flex-1 rounded-lg bg-ink py-2 font-semibold text-cream">Guardar</button>
                <ConfirmButton name="_delete" value="1" message="¿Eliminar esta foto de la galería?" className="rounded-lg px-3 py-2 text-red-700 ring-1 ring-red-200">Eliminar</ConfirmButton>
              </div>
            </form>
          </Card>
        ))}
      </div>
    </>
  );
}
