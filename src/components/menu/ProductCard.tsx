"use client";
import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { formatMXN } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useDict } from "@/components/ui/DictProvider";
import { CupArt } from "./CupArt";

export function ProductCard({ product, onSelect, index = 0 }: { product: Product; onSelect: (p: Product) => void; index?: number }) {
  const t = useDict();
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rx = useSpring(useTransform(my, [0, 1], [8, -8]), { stiffness: 160, damping: 18 });
  const ry = useSpring(useTransform(mx, [0, 1], [-10, 10]), { stiffness: 160, damping: 18 });
  const glareX = useTransform(mx, [0, 1], ["0%", "100%"]);
  const minPrice = Math.min(...product.sizes.map((s) => s.price_cents));

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-8% 0px" }}
      transition={{ duration: 1, delay: (index % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1000 }}
    >
      <motion.button
        type="button"
        onClick={() => product.available && onSelect(product)}
        disabled={!product.available}
        onPointerMove={(e) => {
          if (reduce || e.pointerType !== "mouse") return;
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width);
          my.set((e.clientY - r.top) / r.height);
        }}
        onPointerLeave={() => {
          mx.set(0.5);
          my.set(0.5);
        }}
        style={reduce ? undefined : { rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }}
        className="group relative block w-full overflow-hidden rounded-[1.75rem] border border-gold/15 bg-gradient-to-b from-bean to-roast text-left shadow-[0_30px_60px_-30px_rgba(0,0,0,0.8)] transition-colors hover:border-gold/45 disabled:opacity-60"
        aria-label={`${product.name}, ${t.menu.from} ${formatMXN(minPrice)}`}
      >
        <div className="relative aspect-[4/5] overflow-hidden">
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
              className="object-cover transition-transform duration-[1.4s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06]"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_40%,#3a2a1e,transparent_70%)]">
              <CupArt slug={product.slug} className="h-[72%] w-auto drop-shadow-[0_25px_30px_rgba(0,0,0,.55)] transition-transform duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:-translate-y-2 group-hover:rotate-[-3deg]" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-roast via-roast/10 to-transparent" />
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: useTransform(glareX, (x) => `radial-gradient(circle at ${x} 30%, rgba(255,240,210,.55), transparent 45%)`) }}
          />
          {!product.available && (
            <span className="eyebrow absolute top-4 left-4 rounded-full bg-espresso/80 px-3 py-1.5 text-gold-pale">{t.menu.soldOut}</span>
          )}
        </div>
        <div className="relative -mt-16 flex items-end justify-between gap-3 p-6" style={{ transform: "translateZ(40px)" }}>
          <div>
            <h3 className="font-display text-3xl leading-none text-cream">{product.name}</h3>
            <p className="mt-2 text-sm text-cream/60">
              {product.sizes.map((s) => s.label).join(" · ")}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] tracking-[0.3em] text-gold-light/70 uppercase">{t.menu.from}</p>
            <p className="font-display text-2xl text-gold-light">{formatMXN(minPrice)}</p>
          </div>
        </div>
        <span className="absolute top-4 right-4 grid h-11 w-11 place-items-center rounded-full bg-gold-light text-espresso opacity-0 shadow-lg transition-all duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 max-md:opacity-100" aria-hidden>
          +
        </span>
      </motion.button>
    </motion.article>
  );
}
