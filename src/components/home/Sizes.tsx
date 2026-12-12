"use client";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CupArt } from "@/components/menu/CupArt";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function Sizes({ from12, from16 }: { from12: string; from16: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: root.current, start: "top 75%", end: "bottom 60%", scrub: 1 },
        });
        tl.from(".size-cup-12", { yPercent: 40, rotate: -8, opacity: 0 }, 0)
          .from(".size-cup-16", { yPercent: 55, rotate: 8, opacity: 0 }, 0.1)
          .from(".size-label", { y: 40, opacity: 0, stagger: 0.1 }, 0.2)
          .from(".size-title", { letterSpacing: "0.6em", opacity: 0 }, 0);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-[linear-gradient(180deg,#120e0b,#221811_60%,#120e0b)] py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-6 text-center sm:px-8">
        <p className="size-title eyebrow text-gold">Ahora disponibles en</p>
        <h2 className="font-script gold-text mt-4 text-[clamp(3.6rem,9vw,7.5rem)] leading-none">dos tamaños</h2>
        <div className="mt-14 flex items-end justify-center gap-6 sm:gap-20">
          <div className="flex flex-col items-center">
            <CupArt slug="biscoff" className="size-cup-12 h-[30vh] max-h-72 w-auto drop-shadow-[0_40px_40px_rgba(0,0,0,.6)]" />
            <div className="size-label mt-8">
              <p className="font-display text-5xl text-cream">12 oz</p>
              <p className="mt-1 text-sm tracking-[0.25em] text-gold-light/80 uppercase">desde {from12}</p>
            </div>
          </div>
          <div className="flex flex-col items-center">
            <CupArt slug="bombon-tostado" className="size-cup-16 h-[40vh] max-h-96 w-auto drop-shadow-[0_40px_40px_rgba(0,0,0,.6)]" />
            <div className="size-label mt-8">
              <p className="font-display text-5xl text-cream">16 oz</p>
              <p className="mt-1 text-sm tracking-[0.25em] text-gold-light/80 uppercase">desde {from16}</p>
            </div>
          </div>
        </div>
        <p className="font-script mt-14 text-4xl text-gold-pale">¡Elige tu favorito!</p>
      </div>
    </section>
  );
}
