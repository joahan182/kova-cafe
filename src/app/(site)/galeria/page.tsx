import type { Metadata } from "next";
import { GalleryGrid } from "@/components/home/GalleryGrid";
import { PageHero } from "@/components/layout/PageHero";
import { getGallery, getSettings } from "@/lib/data";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Galería",
  description: "Fotos de KOVA Café en Mexicali: lattes con cold foam, especialidades de la casa y novedades.",
  alternates: { canonical: "/galeria" },
};

export default async function GalleryPage() {
  const [items, settings] = await Promise.all([getGallery(), getSettings()]);
  return (
    <>
      <PageHero eyebrow="@_kovacafe" title="Galería" script="KOVA" />
      <section className="bg-espresso pb-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-8">
          <GalleryGrid items={items} />
          <div className="mt-16 text-center">
            <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="btn-gold">
              Ver más en Instagram
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
