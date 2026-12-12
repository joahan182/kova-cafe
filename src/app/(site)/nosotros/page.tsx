import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/layout/PageHero";
import { Reveal } from "@/components/ui/Reveal";
import { LogoSeal } from "@/components/ui/Logo";
import { getSettings } from "@/lib/data";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Nosotros",
  description: "KOVA Café, Mexicali: hecho para endulzar tus días, un latte a la vez.",
  alternates: { canonical: "/nosotros" },
};

export default async function AboutPage() {
  const settings = await getSettings();
  return (
    <>
      <PageHero eyebrow="Nosotros" title="Hecho para" script="endulzar tus días" />

      <section className="paper py-24 sm:py-32">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 sm:px-8 md:grid-cols-2">
          <Reveal>
            <div className="relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden rounded-[2rem] shadow-2xl">
              <Image src="/images/feed/latte-otono.jpg" alt="Latte KOVA de temporada" fill sizes="(min-width:768px) 450px, 90vw" className="object-cover" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <LogoSeal size={72} />
            <p className="font-display mt-8 text-[clamp(2rem,4vw,3.2rem)] leading-tight text-ink">
              “Hecho para endulzar tus días, <span className="font-script text-caramel">un latte a la vez.</span>”
            </p>
            {settings.about_es ? (
              <div className="mt-8 space-y-4 text-lg whitespace-pre-line text-cocoa">{settings.about_es}</div>
            ) : (
              <p className="mt-8 text-lg text-cocoa">
                En KOVA Café, en Mexicali, cada bebida lleva cold foam y se sirve en 12 oz o 16 oz. Nuestra especialidad de la casa:
                el increíble sabor de Biscoff en cada sorbo.
              </p>
            )}
          </Reveal>
        </div>
      </section>

      <section className="bg-espresso py-24 sm:py-32">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 sm:grid-cols-3 sm:px-8">
          {[
            ["biscoff-especialidad", "Sabor Biscoff", "Galletas Biscoff originales. Cremoso y único: un sabor que te enamora."],
            ["bombon-tostado", "Bombón Tostado", "Uno de nuestros lattes de autor."],
            ["combo-galletas", "Lattes y galletas", "Cinnamon Toast y Bombón Tostado, con galleta Biscoff y galleta con chispas de chocolate."],
          ].map(([img, title, body], i) => (
            <Reveal key={img} delay={i * 0.1} className="group overflow-hidden rounded-[1.75rem] border border-gold/15 bg-roast">
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image src={`/images/feed/${img}.jpg`} alt={title} fill sizes="(min-width:640px) 33vw, 90vw" className="object-cover transition duration-[1.4s] group-hover:scale-105" />
              </div>
              <div className="p-6">
                <h2 className="font-display text-3xl text-cream">{title}</h2>
                <p className="mt-2 text-cream/65">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <div className="mt-16 text-center">
          <Link href="/menu" className="btn-gold">Ver menú</Link>
        </div>
      </section>
    </>
  );
}
