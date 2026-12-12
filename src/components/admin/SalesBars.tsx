import { formatMXN } from "@/lib/format";

/** Single-series bar chart: one hue, 4px rounded tops on the baseline, hover tooltip per bar. */
export function SalesBars({ data, labelEvery = 1 }: { data: { key: string; label: string; cents: number; orders: number }[]; labelEvery?: number }) {
  const max = Math.max(1, ...data.map((d) => d.cents));
  return (
    <figure>
      <div className="relative flex h-48 items-end gap-[2px] border-b border-ink/15" role="img" aria-label="Ventas por periodo; los valores exactos están en la tabla">
        {[0.5, 1].map((f) => (
          <div key={f} className="pointer-events-none absolute inset-x-0 border-t border-dashed border-ink/[0.07]" style={{ bottom: `${f * 100}%` }}>
            <span className="absolute -top-2 right-0 bg-white pl-1 text-[10px] text-stone-500">{formatMXN(max * f)}</span>
          </div>
        ))}
        {data.map((d) => (
          <div key={d.key} className="group relative flex h-full flex-1 items-end">
            <div className="w-full rounded-t-[4px] bg-[#b0702a] transition-opacity group-hover:opacity-80" style={{ height: `${(d.cents / max) * 100}%`, minHeight: d.cents ? 2 : 0 }} />
            <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 rounded-lg bg-ink px-3 py-2 text-xs whitespace-nowrap text-cream shadow-lg group-hover:block">
              <p className="font-semibold">{d.label}</p>
              <p>{formatMXN(d.cents)} · {d.orders} pedidos</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-[2px] text-[10px] text-stone-500">
        {data.map((d, i) => <span key={d.key} className="flex-1 truncate text-center">{i % labelEvery === 0 ? d.label : ""}</span>)}
      </div>
    </figure>
  );
}
