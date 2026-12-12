export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="relative overflow-hidden border-y border-gold/15 bg-roast py-6" aria-hidden>
      <div className="marquee flex w-max items-center gap-10 whitespace-nowrap">
        {row.map((name, i) => (
          <span key={i} className="flex items-center gap-10">
            <span className={`font-display text-4xl sm:text-5xl ${i % 2 ? "font-script text-gold-light" : "text-cream/85"}`}>{name}</span>
            <svg width="14" height="18" viewBox="0 0 14 18" className="text-gold" fill="currentColor">
              <ellipse cx="7" cy="9" rx="6" ry="8.5" />
              <path d="M7 1c-2 3 2 6 0 8s-2 5 0 8" stroke="#1e1712" strokeWidth="1.3" fill="none" />
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
