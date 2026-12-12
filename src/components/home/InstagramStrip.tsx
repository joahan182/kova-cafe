"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import type { GalleryItem } from "@/lib/types";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function InstagramStrip({ items, instagramUrl }: { items: GalleryItem[]; instagramUrl: string }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth + 64;
        gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: 1, pin: true, invalidateOnRefresh: true },
        });
        gsap.utils.toArray<HTMLElement>(".ig-img").forEach((img) => {
          gsap.fromTo(img, { scale: 1.18 }, { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true } });
        });
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [items.length] },
  );

  return (
    <section ref={root} className="relative overflow-hidden bg-espresso md:h-[100svh]">
      <div className="flex h-full flex-col justify-center py-24 md:py-0">
        <div className="mx-auto mb-10 flex w-full max-w-7xl items-end justify-between gap-6 px-6 sm:px-8">
          <div>
            <p className="eyebrow text-gold">@_kovacafe</p>
            <h2 className="font-display mt-3 text-[clamp(2.6rem,5vw,4.5rem)] leading-none text-cream">
              Desde nuestro <span className="font-script text-gold-light">Instagram</span>
            </h2>
          </div>
          <Link href="/galeria" className="btn-ghost hidden shrink-0 sm:inline-flex">Ver galería</Link>
        </div>
        <div ref={track} className="flex gap-5 overflow-x-auto px-6 pb-4 sm:px-8 md:overflow-visible md:pb-0" style={{ scrollSnapType: "x mandatory" }}>
          {items.map((it, i) => (
            <figure
              key={it.id}
              className={`relative shrink-0 overflow-hidden rounded-[1.5rem] border border-gold/10 ${i % 3 === 1 ? "md:mt-16" : ""} h-[58vh] max-h-[560px] w-[72vw] sm:w-[42vw] md:w-[26vw]`}
              style={{ scrollSnapAlign: "center" }}
            >
              <Image src={it.image_url} alt={it.alt_es} fill sizes="(min-width:768px) 26vw, 72vw" className="ig-img object-cover" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-16 text-sm text-cream/85">{it.alt_es}</figcaption>
            </figure>
          ))}
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="grid h-[58vh] max-h-[560px] w-[72vw] shrink-0 place-items-center rounded-[1.5rem] border border-gold/30 text-center transition hover:bg-gold/10 sm:w-[42vw] md:w-[26vw]"
            style={{ scrollSnapAlign: "center" }}
          >
            <span>
              <span className="font-display block text-4xl text-cream">Síguenos</span>
              <span className="eyebrow mt-3 block text-gold-light">@_kovacafe →</span>
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
