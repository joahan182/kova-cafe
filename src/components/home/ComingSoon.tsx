import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";

export function ComingSoon() {
  return (
    <section className="relative overflow-hidden bg-roast py-24 sm:py-32">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 sm:px-8 md:grid-cols-2">
        <Reveal>
          <div className="relative mx-auto aspect-[3/4] w-full max-w-sm overflow-hidden rounded-[2rem] border border-gold/20 shadow-2xl">
            <Image src="/images/feed/proximamente-donas.jpg" alt="Donas que llegarán pronto a KOVA" fill sizes="(min-width:768px) 380px, 90vw" className="object-cover" />
          </div>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="eyebrow text-gold">Próximamente en KOVA Café</p>
          <h2 className="font-display mt-4 text-[clamp(2.8rem,6vw,5rem)] leading-[0.95] text-cream">
            Algo dulce <span className="font-script gold-text">viene en camino</span>
          </h2>
          <p className="mt-6 max-w-md text-cream/65">Mantente al pendiente en nuestro Instagram para ser de los primeros en probarlo.</p>
          <a href="https://www.instagram.com/_kovacafe/" target="_blank" rel="noopener noreferrer" className="btn-ghost mt-8">
            Seguir a @_kovacafe
          </a>
        </Reveal>
      </div>
    </section>
  );
}
