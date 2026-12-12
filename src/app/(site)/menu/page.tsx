import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/layout/PageHero";
import { MenuBrowser } from "@/components/menu/MenuBrowser";
import { Reveal } from "@/components/ui/Reveal";
import { getMenu } from "@/lib/data";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Menú",
  description: "Menú de KOVA Café en Mexicali: lattes Biscoff, Bombón Tostado, Cocoa Puffs, Pumpkin y más, en 12 oz y 16 oz, con cold foam. Ordena en línea.",
  alternates: { canonical: "/menu" },
};

export default async function MenuPage() {
  const menu = await getMenu();
  return (
    <>
      <PageHero eyebrow="Menú" title="Nuestro" script="menú" sub="Todas nuestras bebidas llevan cold foam. Toca un latte para personalizarlo." />
      <div className="bg-espresso pb-28">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <MenuBrowser categories={menu} />

          <Reveal className="mt-24 grid items-center gap-10 rounded-[2rem] border border-gold/15 bg-roast p-6 sm:p-10 md:grid-cols-[320px_1fr]">
            <div className="relative mx-auto aspect-[1142/1568] w-full max-w-[320px] overflow-hidden rounded-2xl shadow-2xl">
              <Image src="/images/feed/menu-completo.jpg" alt="Menú impreso de KOVA Café" fill sizes="320px" className="object-cover" />
            </div>
            <div>
              <p className="eyebrow text-gold">Cold foam &amp; extras</p>
              <h2 className="font-display mt-3 text-4xl text-cream sm:text-5xl">Corona tu latte</h2>
              <p className="mt-4 max-w-lg text-cream/70">
                Cold foam de vanilla, caramelo, Biscoff o banana incluido en todas las bebidas. Agrega un extra shot de espresso por $10.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </>
  );
}
