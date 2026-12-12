"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { GalleryItem } from "@/lib/types";

const LABELS: Record<string, string> = { todo: "Todo", cafe: "Café", temporada: "Temporada", novedades: "Novedades" };

export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const collections = ["todo", ...Array.from(new Set(items.map((i) => i.collection)))];
  const [filter, setFilter] = useState("todo");
  const [open, setOpen] = useState<number | null>(null);
  const shown = filter === "todo" ? items : items.filter((i) => i.collection === filter);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % shown.length));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + shown.length) % shown.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, shown.length]);

  return (
    <>
      <div className="mb-10 flex flex-wrap justify-center gap-2" role="tablist" aria-label="Colecciones">
        {collections.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={filter === c}
            onClick={() => setFilter(c)}
            className={`rounded-full border px-5 py-2.5 text-xs font-semibold tracking-[0.25em] uppercase transition ${filter === c ? "border-gold bg-gold text-espresso" : "border-gold/30 text-gold-pale hover:border-gold"}`}
          >
            {LABELS[c] ?? c}
          </button>
        ))}
      </div>
      <motion.ul layout className="columns-2 gap-4 sm:gap-5 lg:columns-3">
        <AnimatePresence>
          {shown.map((it, i) => (
            <motion.li
              key={it.id}
              layout
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="mb-4 break-inside-avoid sm:mb-5"
            >
              <button onClick={() => setOpen(i)} className="group relative block w-full overflow-hidden rounded-[1.25rem] border border-gold/10" aria-label={`Ampliar: ${it.alt_es}`}>
                <Image src={it.image_url} alt={it.alt_es} width={600} height={800} sizes="(min-width:1024px) 33vw, 50vw" className="h-auto w-full transition duration-[1.2s] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      <AnimatePresence>
        {open !== null && shown[open] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={shown[open].alt_es}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4 backdrop-blur"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(null)}
          >
            <motion.figure
              key={shown[open].id}
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-[80svh] w-full max-w-3xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image src={shown[open].image_url} alt={shown[open].alt_es} fill sizes="90vw" className="object-contain" />
              <figcaption className="absolute -bottom-10 inset-x-0 text-center text-sm text-cream/70">{shown[open].alt_es}</figcaption>
            </motion.figure>
            <button className="absolute top-5 right-5 grid h-12 w-12 place-items-center rounded-full bg-white/10 text-cream" aria-label="Cerrar" onClick={() => setOpen(null)}>✕</button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
