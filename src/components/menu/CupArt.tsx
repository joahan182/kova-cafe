// Illustrated KOVA iced-latte cup, used for drinks that don't have a photo yet.
// Colours are an interpretation of each flavour, not a product photo.

type Palette = { coffee: string; milk: string; foam: string; topping?: string; drizzle?: string; shape?: "dot" | "square" | "dust" };

export const FLAVOR_PALETTES: Record<string, Palette> = {
  biscoff: { coffee: "#a46b38", milk: "#e9d3b0", foam: "#f4e7cf", topping: "#9b5f2a", drizzle: "#b5763a", shape: "dust" },
  "bombon-tostado": { coffee: "#8f5c36", milk: "#e6cfae", foam: "#f6ebdb", topping: "#c58a4a", shape: "dust" },
  vainilla: { coffee: "#c69a6c", milk: "#efe0c6", foam: "#fbf5e9" },
  "brown-sugar-cinnamon": { coffee: "#86522c", milk: "#e3c9a3", foam: "#f3e5cd", topping: "#8a4f22", shape: "dust" },
  "cinnamon-toast-crunch": { coffee: "#b07a45", milk: "#ead5b4", foam: "#f5e9d3", topping: "#c98f4c", shape: "square" },
  duvalin: { coffee: "#9d6a4b", milk: "#ecd4c4", foam: "#f8e9e4", drizzle: "#d98a9a", topping: "#6b3f2a", shape: "dust" },
  "cocoa-puffs": { coffee: "#80522f", milk: "#e2c8a5", foam: "#f4e8d4", topping: "#4a2a17", shape: "dot" },
  "caramel-creme": { coffee: "#ad763b", milk: "#ecd6b2", foam: "#f8ecd5", drizzle: "#c4842f" },
  pumpkin: { coffee: "#b4703a", milk: "#ecd0aa", foam: "#f6e8d1", topping: "#b0602a", shape: "dust" },
};

const DEFAULT: Palette = FLAVOR_PALETTES.vainilla;

function seeded(n: number) {
  const x = Math.sin(n * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function CupArt({ slug, className = "" }: { slug: string; className?: string }) {
  const p = FLAVOR_PALETTES[slug] ?? DEFAULT;
  const id = `cup-${slug}`;
  const toppings = Array.from({ length: p.shape === "dust" ? 40 : 14 }, (_, i) => ({
    x: 34 + seeded(i + 1) * 52,
    y: 22 + seeded(i + 50) * 8,
    r: p.shape === "dust" ? 0.6 + seeded(i + 99) * 0.8 : 2.6 + seeded(i + 7) * 1.4,
  }));
  return (
    <svg viewBox="0 0 120 150" className={className} role="img" aria-label="Ilustración de latte KOVA">
      <defs>
        <linearGradient id={`${id}-liq`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.foam} />
          <stop offset="0.16" stopColor={p.foam} />
          <stop offset="0.2" stopColor={p.milk} />
          <stop offset="0.55" stopColor={p.coffee} />
          <stop offset="0.85" stopColor={p.milk} />
          <stop offset="1" stopColor={p.coffee} />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.18" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.8" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.3" />
        </linearGradient>
        <clipPath id={`${id}-clip`}>
          <path d="M28 24 L92 24 L84 138 Q60 142 36 138 Z" />
        </clipPath>
      </defs>
      <ellipse cx="60" cy="142" rx="30" ry="4" fill="#000" opacity="0.25" />
      <g clipPath={`url(#${id}-clip)`}>
        <rect x="20" y="24" width="80" height="120" fill={`url(#${id}-liq)`} />
        {/* marbled milk swirl */}
        <path d="M30 70 C45 60 55 84 70 72 S88 66 92 74 L92 92 C78 86 70 100 56 92 S36 88 30 96 Z" fill={p.milk} opacity="0.55" />
        {p.drizzle && (
          <path d="M34 40 C44 52 40 74 50 90 M70 40 C64 58 78 76 72 108 M86 44 C80 60 88 70 84 86" stroke={p.drizzle} strokeWidth="2.4" fill="none" opacity="0.7" strokeLinecap="round" />
        )}
        {/* ice */}
        <rect x="42" y="44" width="14" height="13" rx="3" fill="#fff" opacity="0.18" transform="rotate(12 49 50)" />
        <rect x="62" y="52" width="13" height="12" rx="3" fill="#fff" opacity="0.14" transform="rotate(-10 68 58)" />
        <rect x="35" y="104" width="10" height="34" fill="#fff" opacity="0.08" />
      </g>
      {/* foam dome + toppings */}
      <path d="M27 25 Q60 10 93 25 Z" fill={p.foam} />
      {p.topping &&
        toppings.map((t, i) =>
          p.shape === "square" ? (
            <rect key={i} x={t.x} y={t.y - 6} width={t.r * 1.6} height={t.r * 1.6} rx="0.6" fill={p.topping} transform={`rotate(${i * 23} ${t.x} ${t.y})`} />
          ) : (
            <circle key={i} cx={t.x} cy={t.y - (p.shape === "dot" ? 5 : 2)} r={t.r} fill={p.topping} />
          ),
        )}
      {/* cup */}
      <path d="M28 24 L92 24 L84 138 Q60 142 36 138 Z" fill={`url(#${id}-glass)`} stroke="#fff" strokeOpacity="0.45" strokeWidth="0.8" />
      <ellipse cx="60" cy="24" rx="32.5" ry="3" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1" />
      {/* KOVA seal */}
      <circle cx="60" cy="96" r="15" fill="#f5ecdc" stroke="#b98b3e" strokeWidth="1.2" />
      <circle cx="60" cy="96" r="12.5" fill="none" stroke="#b98b3e" strokeWidth="0.4" />
      <text x="60" y="99.5" textAnchor="middle" fontFamily="Georgia, serif" fontSize="9" fill="#a87a2e" fontStyle="italic">
        Kova
      </text>
    </svg>
  );
}
