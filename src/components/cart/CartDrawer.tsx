"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { formatMXN } from "@/lib/format";
import { useDict } from "@/components/ui/DictProvider";
import { CupArt } from "@/components/menu/CupArt";
import { cartSubtotal, useCart } from "./store";

export function CartDrawer() {
  const t = useDict();
  const { lines, open, setOpen, setQty, remove } = useCart();
  const subtotal = cartSubtotal(lines);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, setOpen]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[60]">
          <motion.button
            aria-label={t.menu.close}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={t.cart.title}
            className="paper absolute top-0 right-0 flex h-full w-full max-w-md flex-col shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-6 py-5">
              <h2 className="font-display text-3xl">{t.cart.title}</h2>
              <button onClick={() => setOpen(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-ink/5" aria-label={t.menu.close}>
                <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-6 px-8 text-center">
                <CupArt slug="vainilla" className="h-40 w-32 opacity-80" />
                <p className="font-display text-2xl text-cocoa">{t.cart.empty}</p>
                <Link href="/menu" onClick={() => setOpen(false)} className="btn-ink">
                  {t.cart.browse}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-6" data-lenis-prevent>
                  <AnimatePresence initial={false}>
                    {lines.map((l) => (
                      <motion.li
                        key={l.key}
                        layout
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        className="flex gap-4 py-5"
                      >
                        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-roast">
                          {l.image ? (
                            <Image src={l.image} alt="" fill sizes="64px" className="object-cover" />
                          ) : (
                            <CupArt slug={l.productId} className="absolute inset-1" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex justify-between gap-2">
                            <p className="font-display text-xl leading-tight">{l.name}</p>
                            <p className="font-semibold">{formatMXN(l.unitPriceCents * l.quantity)}</p>
                          </div>
                          <p className="text-sm text-cocoa">
                            {l.sizeLabel}
                            {l.optionLabels.length > 0 && ` · ${l.optionLabels.join(" · ")}`}
                          </p>
                          {l.instructions && <p className="mt-0.5 text-xs text-mist italic">“{l.instructions}”</p>}
                          <div className="mt-3 flex items-center gap-3">
                            <div className="flex items-center rounded-full border border-ink/15">
                              <button className="h-8 w-8 text-lg" onClick={() => setQty(l.key, l.quantity - 1)} aria-label={`Quitar uno de ${l.name}`}>−</button>
                              <span className="w-6 text-center text-sm font-semibold" aria-live="polite">{l.quantity}</span>
                              <button className="h-8 w-8 text-lg" onClick={() => setQty(l.key, l.quantity + 1)} aria-label={`Agregar uno de ${l.name}`}>+</button>
                            </div>
                            <button onClick={() => remove(l.key)} className="text-xs tracking-widest text-cocoa uppercase underline-offset-4 hover:underline">
                              {t.cart.remove}
                            </button>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
                <div className="border-t border-ink/10 px-6 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                  <div className="mb-4 flex justify-between text-lg">
                    <span>{t.cart.subtotal}</span>
                    <span className="font-semibold">{formatMXN(subtotal)} MXN</span>
                  </div>
                  <Link href="/checkout" onClick={() => setOpen(false)} className="btn-gold w-full">
                    {t.cart.checkout}
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
