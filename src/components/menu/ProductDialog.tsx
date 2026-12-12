"use client";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { formatMXN } from "@/lib/format";
import type { Product } from "@/lib/types";
import { useCart } from "@/components/cart/store";
import { useDict } from "@/components/ui/DictProvider";
import { CupArt } from "./CupArt";

const ConfiguratorScene = dynamic(() => import("@/components/three/ConfiguratorScene"), { ssr: false });

export function ProductDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  return <AnimatePresence>{product && <DialogBody key={product.id} product={product} onClose={onClose} />}</AnimatePresence>;
}

function DialogBody({ product, onClose }: { product: Product; onClose: () => void }) {
  const t = useDict();
  const add = useCart((s) => s.add);
  const [sizeId, setSizeId] = useState(product.sizes[product.sizes.length - 1]?.id ?? "");
  const [picked, setPicked] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(
      product.groups.map((g) => [g.id, g.required ? [g.options.find((o) => o.available)?.id ?? ""].filter(Boolean) : []]),
    ),
  );
  const [qty, setQty] = useState(1);
  const [notes, setNotes] = useState("");
  const [view, setView] = useState<"3d" | "photo">("3d");
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const size = product.sizes.find((s) => s.id === sizeId);
  const chosenOptions = useMemo(
    () => product.groups.flatMap((g) => g.options.filter((o) => picked[g.id]?.includes(o.id))),
    [picked, product.groups],
  );
  const unit = (size?.price_cents ?? 0) + chosenOptions.reduce((s, o) => s + o.price_cents, 0);
  const missing = product.groups.some((g) => g.required && !(picked[g.id]?.length > 0));
  const foamGroup = product.groups.find((g) => g.slug === "cold-foam");
  const foamName = foamGroup?.options.find((o) => picked[foamGroup.id]?.includes(o.id))?.name_es;
  const isLarge = size ? size.sort === Math.max(...product.sizes.map((s) => s.sort)) : true;

  const toggle = (groupId: string, optionId: string, max: number) =>
    setPicked((p) => {
      const cur = p[groupId] ?? [];
      if (cur.includes(optionId)) {
        const g = product.groups.find((x) => x.id === groupId);
        return g?.required && cur.length === 1 ? p : { ...p, [groupId]: cur.filter((i) => i !== optionId) };
      }
      return { ...p, [groupId]: max === 1 ? [optionId] : [...cur, optionId].slice(-max) };
    });

  const submit = () => {
    if (!size || missing) return;
    add({
      productId: product.id,
      sizeId: size.id,
      optionIds: chosenOptions.map((o) => o.id),
      quantity: qty,
      instructions: notes.trim().slice(0, 200),
      name: product.name,
      sizeLabel: size.label,
      optionLabels: chosenOptions.map((o) => o.name_es),
      unitPriceCents: unit,
      image: product.image_url,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
      <motion.button
        aria-label={t.menu.close}
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-title"
        className="paper relative grid max-h-[94svh] w-full max-w-5xl overflow-hidden rounded-t-[2rem] shadow-2xl sm:rounded-[2rem] md:grid-cols-2"
        initial={{ y: "100%", opacity: 0.5 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="relative h-[34svh] bg-gradient-to-b from-roast to-espresso md:h-auto md:min-h-[560px]">
          {view === "3d" || !product.image_url ? (
            <div className="absolute inset-0">
              <div className="absolute inset-0 grid place-items-center">
                <CupArt slug={product.slug} className="h-1/2 w-auto opacity-30 blur-[1px]" />
              </div>
              <ConfiguratorScene slug={product.slug} foam={foamName} large={isLarge} />
            </div>
          ) : (
            <Image src={product.image_url} alt={product.name} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          )}
          {product.image_url && (
            <div className="absolute bottom-4 left-4 flex rounded-full bg-espresso/70 p-1 text-[11px] font-semibold tracking-widest text-cream uppercase backdrop-blur">
              {(["3d", "photo"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`rounded-full px-4 py-2 transition ${view === v ? "bg-gold-light text-espresso" : ""}`}
                  aria-pressed={view === v}
                >
                  {v === "3d" ? "3D" : "Foto"}
                </button>
              ))}
            </div>
          )}
          {view === "3d" && (
            <p className="pointer-events-none absolute right-4 bottom-5 text-[10px] tracking-[0.3em] text-cream/50 uppercase">Arrastra para girar</p>
          )}
        </div>

        <div className="flex max-h-[60svh] flex-col md:max-h-[94svh]">
          <div className="flex-1 overflow-y-auto p-6 sm:p-8" data-lenis-prevent>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-gold">Latte</p>
                <h2 id="product-title" className="font-display mt-1 text-5xl leading-none">
                  {product.name}
                </h2>
              </div>
              <button ref={closeRef} onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-ink/5" aria-label={t.menu.close}>
                <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            {product.description_es && <p className="mt-3 text-cocoa">{product.description_es}</p>}

            <fieldset className="mt-7">
              <legend className="label">{t.menu.size}</legend>
              <div className="grid grid-cols-2 gap-3">
                {product.sizes.map((s) => (
                  <label
                    key={s.id}
                    className={`cursor-pointer rounded-2xl border px-4 py-3.5 transition ${s.id === sizeId ? "border-gold bg-gold/10 shadow-[inset_0_0_0_1px_var(--color-gold)]" : "border-ink/15 hover:border-gold/60"}`}
                  >
                    <input type="radio" name="size" className="sr-only" checked={s.id === sizeId} onChange={() => setSizeId(s.id)} />
                    <span className="block font-display text-2xl">{s.label}</span>
                    <span className="text-sm text-cocoa">{formatMXN(s.price_cents)}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            {product.groups.map((g) => (
              <fieldset key={g.id} className="mt-6">
                <legend className="label flex w-full items-center justify-between">
                  <span>{g.name_es}</span>
                  <span className="text-[10px] tracking-widest text-mist">{g.required ? t.menu.required : t.menu.optional}</span>
                </legend>
                <div className="flex flex-wrap gap-2">
                  {g.options.map((o) => {
                    const on = picked[g.id]?.includes(o.id);
                    return (
                      <button
                        key={o.id}
                        type="button"
                        disabled={!o.available}
                        onClick={() => toggle(g.id, o.id, g.max_select)}
                        aria-pressed={on}
                        className={`rounded-full border px-4 py-2.5 text-sm transition disabled:opacity-40 ${on ? "border-ink bg-ink text-cream" : "border-ink/20 hover:border-ink/60"}`}
                      >
                        {o.name_es}
                        {o.price_cents > 0 && <span className="ml-1.5 opacity-70">+{formatMXN(o.price_cents)}</span>}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}

            <label className="mt-6 block">
              <span className="label">{t.menu.instructions}</span>
              <input className="field" maxLength={200} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder={t.menu.instructionsPh} />
            </label>
          </div>

          <div className="flex items-center gap-3 border-t border-ink/10 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8">
            <div className="flex items-center rounded-full border border-ink/20">
              <button className="h-12 w-11 text-xl" onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Menos">−</button>
              <span className="w-6 text-center font-semibold" aria-live="polite">{qty}</span>
              <button className="h-12 w-11 text-xl" onClick={() => setQty((q) => Math.min(50, q + 1))} aria-label="Más">+</button>
            </div>
            <button onClick={submit} disabled={missing || !size} className="btn-ink flex-1 !py-4 disabled:opacity-50">
              <span className="sm:hidden">{t.menu.add}</span>
              <span className="hidden sm:inline">{t.menu.addToCart}</span> · {formatMXN(unit * qty)}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
