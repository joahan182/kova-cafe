"use client";
import Link from "next/link";
import { useState } from "react";
import { useHydrated } from "@/lib/hooks";
import { formatMXN } from "@/lib/format";
import { cartSubtotal, useCart } from "./store";

interface Props {
  paymentsEnabled: boolean;
  settings: {
    ordering_open: boolean;
    pickup_enabled: boolean;
    delivery_enabled: boolean;
    delivery_fee_cents: number;
    delivery_min_cents: number;
    delivery_area_es: string | null;
    phone: string | null;
    address: string | null;
    instagram_url: string;
  };
}

export function CheckoutForm({ paymentsEnabled, settings }: Props) {
  const lines = useCart((s) => s.lines);
  const mounted = useHydrated();
  const [fulfillment, setFulfillment] = useState<"pickup" | "delivery">(settings.pickup_enabled ? "pickup" : "delivery");
  const [code, setCode] = useState("");
  const [discount, setDiscount] = useState<{ code: string; amount: number } | null>(null);
  const [codeMsg, setCodeMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const subtotal = cartSubtotal(lines);
  const fee = fulfillment === "delivery" ? settings.delivery_fee_cents : 0;
  const total = Math.max(0, subtotal - (discount?.amount ?? 0)) + fee;
  const canOrder = paymentsEnabled && settings.ordering_open && (settings.pickup_enabled || settings.delivery_enabled);
  const tel = settings.phone?.replace(/[^\d+]/g, "");

  async function applyCode() {
    setCodeMsg(null);
    const res = await fetch("/api/discount", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, subtotal }) });
    const data = await res.json().catch(() => ({}));
    if (data.valid) {
      setDiscount({ code: data.code, amount: data.discount });
      setCodeMsg(`Descuento aplicado: −${formatMXN(data.discount)}`);
    } else {
      setDiscount(null);
      setCodeMsg("Código no válido");
    }
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const f = new FormData(e.currentTarget);
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          customer: { name: f.get("name"), email: f.get("email"), phone: f.get("phone") },
          fulfillment,
          address: fulfillment === "delivery" ? f.get("address") : undefined,
          notes: f.get("notes") || undefined,
          discountCode: discount?.code,
          items: lines.map((l) => ({
            productId: l.productId,
            sizeId: l.sizeId,
            optionIds: l.optionIds,
            quantity: l.quantity,
            instructions: l.instructions || undefined,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No pudimos iniciar el pago.");
      window.location.assign(data.checkoutUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No pudimos iniciar el pago.");
      setLoading(false);
    }
  }

  if (!mounted) return <div className="mt-10 h-96 animate-pulse rounded-3xl bg-ink/5" />;

  if (lines.length === 0) {
    return (
      <div className="mt-12 rounded-3xl border border-ink/10 bg-white/50 p-10 text-center">
        <p className="font-display text-3xl text-cocoa">Tu carrito está vacío.</p>
        <Link href="/menu" className="btn-ink mt-6">Ver menú</Link>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
      <form onSubmit={onSubmit} className="space-y-8" noValidate={false}>
        {!canOrder && (
          <div role="status" className="rounded-2xl border border-gold/50 bg-gold/10 p-5 text-ink">
            <p className="font-semibold">
              {settings.ordering_open ? "Los pagos en línea estarán disponibles muy pronto." : "Por ahora no estamos recibiendo pedidos en línea."}
            </p>
            <p className="mt-1 text-sm text-cocoa">
              Mientras tanto, haz tu pedido{tel ? <> por teléfono al <a className="underline" href={`tel:${tel}`}>{settings.phone}</a></> : ""} o por{" "}
              <a className="underline" href={settings.instagram_url} target="_blank" rel="noopener noreferrer">Instagram</a>.
            </p>
          </div>
        )}

        <fieldset className="space-y-4">
          <legend className="font-display mb-2 text-3xl text-ink">Tus datos</legend>
          <label className="block"><span className="label">Nombre completo</span><input name="name" required minLength={2} maxLength={80} autoComplete="name" className="field" /></label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block"><span className="label">Correo electrónico</span><input name="email" type="email" required maxLength={120} autoComplete="email" className="field" /></label>
            <label className="block"><span className="label">Teléfono (10 dígitos)</span><input name="phone" type="tel" required inputMode="tel" pattern="[\d\s()+-]{10,16}" autoComplete="tel" className="field" placeholder="686 123 4567" /></label>
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-display mb-4 text-3xl text-ink">Entrega</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {settings.pickup_enabled && (
              <label className={`cursor-pointer rounded-2xl border p-5 transition ${fulfillment === "pickup" ? "border-gold bg-gold/10" : "border-ink/15"}`}>
                <input type="radio" name="fulfillment" className="sr-only" checked={fulfillment === "pickup"} onChange={() => setFulfillment("pickup")} />
                <span className="font-display block text-2xl">Recoger en tienda</span>
                {settings.address && <span className="mt-1 block text-sm text-cocoa">{settings.address}</span>}
              </label>
            )}
            {settings.delivery_enabled ? (
              <label className={`cursor-pointer rounded-2xl border p-5 transition ${fulfillment === "delivery" ? "border-gold bg-gold/10" : "border-ink/15"}`}>
                <input type="radio" name="fulfillment" className="sr-only" checked={fulfillment === "delivery"} onChange={() => setFulfillment("delivery")} />
                <span className="font-display block text-2xl">Entrega a domicilio</span>
                <span className="mt-1 block text-sm text-cocoa">{settings.delivery_fee_cents ? `Envío ${formatMXN(settings.delivery_fee_cents)}` : settings.delivery_area_es}</span>
              </label>
            ) : (
              <div className="rounded-2xl border border-dashed border-ink/20 p-5 text-sm text-cocoa">
                <span className="font-display block text-2xl text-ink">¿Entrega a domicilio?</span>
                {settings.delivery_area_es ?? "Pregúntanos por teléfono o Instagram."}
              </div>
            )}
          </div>
          {fulfillment === "delivery" && (
            <label className="mt-4 block"><span className="label">Dirección de entrega</span><textarea name="address" required minLength={8} maxLength={240} rows={2} autoComplete="street-address" className="field" /></label>
          )}
        </fieldset>

        <label className="block">
          <span className="label">Notas del pedido (opcional)</span>
          <textarea name="notes" maxLength={300} rows={2} className="field" placeholder="Ej. paso a las 5:30 pm" />
        </label>

        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}

        <button type="submit" disabled={!canOrder || loading} className="btn-ink w-full !py-5 disabled:cursor-not-allowed disabled:opacity-50">
          {loading ? "Redirigiendo a Mercado Pago…" : `Pagar ${formatMXN(total)} con Mercado Pago`}
        </button>
        <p className="text-center text-xs text-mist">Pago procesado de forma segura por Mercado Pago. KOVA nunca guarda los datos de tu tarjeta.</p>
      </form>

      <aside className="h-fit rounded-3xl border border-ink/10 bg-white/50 p-6 lg:sticky lg:top-28">
        <h2 className="font-display text-3xl text-ink">Tu pedido</h2>
        <ul className="mt-4 divide-y divide-ink/10">
          {lines.map((l) => (
            <li key={l.key} className="flex justify-between gap-4 py-3 text-sm">
              <span>
                <span className="font-semibold">{l.quantity}× {l.name}</span> · {l.sizeLabel}
                {l.optionLabels.length > 0 && <span className="block text-cocoa">{l.optionLabels.join(" · ")}</span>}
                {l.instructions && <span className="block text-mist italic">“{l.instructions}”</span>}
              </span>
              <span className="shrink-0">{formatMXN(l.unitPriceCents * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Código de descuento" maxLength={32} className="field !py-2.5" aria-label="Código de descuento" />
          <button type="button" onClick={applyCode} disabled={!code || !paymentsEnabled} className="btn-ink !px-5 !py-2.5 disabled:opacity-40">Aplicar</button>
        </div>
        {codeMsg && <p className="mt-2 text-sm text-cocoa" aria-live="polite">{codeMsg}</p>}
        <dl className="mt-5 space-y-2 border-t border-ink/10 pt-4 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatMXN(subtotal)}</dd></div>
          {discount && <div className="flex justify-between text-caramel"><dt>Descuento ({discount.code})</dt><dd>−{formatMXN(discount.amount)}</dd></div>}
          {fee > 0 && <div className="flex justify-between"><dt>Envío</dt><dd>{formatMXN(fee)}</dd></div>}
          <div className="flex justify-between pt-2 text-xl font-semibold text-ink"><dt>Total</dt><dd>{formatMXN(total)} MXN</dd></div>
        </dl>
      </aside>
    </div>
  );
}
