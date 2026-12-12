import Link from "next/link";
import { ColdFoam } from "@/components/home/ColdFoam";
import { ComingSoon } from "@/components/home/ComingSoon";
import { Experience } from "@/components/home/Experience";
import { Hero } from "@/components/home/Hero";
import { InstagramStrip } from "@/components/home/InstagramStrip";
import { Marquee } from "@/components/home/Marquee";
import { Sizes } from "@/components/home/Sizes";
import { Visit } from "@/components/home/Visit";
import { MenuBrowser } from "@/components/menu/MenuBrowser";
import { Reveal } from "@/components/ui/Reveal";
import { getGallery, getMenu, getSettings } from "@/lib/data";
import { formatMXN } from "@/lib/format";

export const revalidate = 300;

export default async function HomePage() {
  const [menu, gallery, settings] = await Promise.all([getMenu(), getGallery(), getSettings()]);
  const all = menu.flatMap((c) => c.products);
  const minFor = (label: string) => {
    const prices = all.flatMap((p) => p.sizes.filter((s) => s.label === label).map((s) => s.price_cents));
    return prices.length ? formatMXN(Math.min(...prices)) : "";
  };

  return (
    <>
      <Hero />
      <Marquee items={all.map((p) => p.name)} />

      <section className="relative bg-espresso py-28 sm:py-36" aria-labelledby="featured-title">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <Reveal className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="eyebrow text-gold">Especialidad de la casa</p>
              <h2 id="featured-title" className="font-display mt-4 max-w-xl text-[clamp(2.6rem,5vw,4.6rem)] leading-[0.95] text-cream">
                Favoritos de <span className="font-script gold-text">la casa</span>
              </h2>
            </div>
            <Link href="/menu" className="btn-ghost self-start md:self-auto">
              Ver menú completo
            </Link>
          </Reveal>
          <MenuBrowser categories={menu} featuredOnly />
        </div>
      </section>

      <ColdFoam />
      <Sizes from12={minFor("12 oz")} from16={minFor("16 oz")} />
      <InstagramStrip items={gallery.filter((g) => g.collection !== "novedades" || g.image_url.includes("dos-tamanos"))} instagramUrl={settings.instagram_url} />
      <Experience />
      <ComingSoon />
      <Visit settings={settings} />
    </>
  );
}
