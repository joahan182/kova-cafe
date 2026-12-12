"use client";
import { useState } from "react";
import type { Category, Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";
import { ProductDialog } from "./ProductDialog";

export function MenuBrowser({ categories, featuredOnly = false }: { categories: Category[]; featuredOnly?: boolean }) {
  const [selected, setSelected] = useState<Product | null>(null);
  const [active, setActive] = useState(categories[0]?.id);
  const shown = featuredOnly
    ? [{ ...categories[0], products: categories.flatMap((c) => c.products).filter((p) => p.featured) }]
    : categories;

  return (
    <>
      {!featuredOnly && categories.length > 1 && (
        <nav aria-label="Categorías" className="sticky top-20 z-20 mb-10 flex gap-2 overflow-x-auto pb-2">
          {categories.map((c) => (
            <a
              key={c.id}
              href={`#${c.slug}`}
              onClick={() => setActive(c.id)}
              className={`shrink-0 rounded-full border px-5 py-2.5 text-xs font-semibold tracking-[0.25em] uppercase transition ${active === c.id ? "border-gold bg-gold text-espresso" : "border-gold/30 text-gold-pale hover:border-gold"}`}
            >
              {c.name_es}
            </a>
          ))}
        </nav>
      )}
      {shown.map((c) => (
        <section key={c.id} id={c.slug} aria-labelledby={`cat-${c.slug}`} className="scroll-mt-28">
          {!featuredOnly && (
            <div className="ornament mb-10">
              <h2 id={`cat-${c.slug}`} className="eyebrow text-gold-light">
                {c.name_es}
              </h2>
            </div>
          )}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8">
            {c.products.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} onSelect={setSelected} />
            ))}
          </div>
        </section>
      ))}
      <ProductDialog product={selected} onClose={() => setSelected(null)} />
    </>
  );
}
