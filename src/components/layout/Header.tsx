"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useHydrated, useScrolledPast } from "@/lib/hooks";
import { AnimatePresence, motion } from "framer-motion";
import { cartCount, useCart } from "@/components/cart/store";
import { useDict } from "@/components/ui/DictProvider";
import { LogoSeal } from "@/components/ui/Logo";

export function Header() {
  const t = useDict();
  const pathname = usePathname();
  const pastTop = useScrolledPast(40);
  const lightPage = pathname.startsWith("/checkout") || pathname.startsWith("/pedido");
  const scrolled = pastTop || lightPage;
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
  }
  const mounted = useHydrated();
  const lines = useCart((s) => s.lines);
  const setOpen = useCart((s) => s.setOpen);
  const count = mounted ? cartCount(lines) : 0;

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
  }, [menuOpen]);

  const links = [
    { href: "/menu", label: t.nav.menu },
    { href: "/nosotros", label: t.nav.about },
    { href: "/galeria", label: t.nav.gallery },
    { href: "/visitanos", label: t.nav.contact },
  ];

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-700 ${
          scrolled || menuOpen ? "bg-espresso/80 py-3 backdrop-blur-xl" : "py-5"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3" aria-label="KOVA Café, inicio">
            <LogoSeal size={scrolled ? 40 : 48} priority className="ring-1 ring-gold/40 transition-all duration-500" />
            <span className="eyebrow hidden text-gold-pale sm:block">Café</span>
          </Link>

          <nav aria-label="Principal" className="hidden items-center gap-9 md:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`group relative text-[0.72rem] font-semibold tracking-[0.3em] uppercase transition-colors ${
                  pathname.startsWith(l.href) ? "text-gold-light" : "text-cream/80 hover:text-cream"
                }`}
              >
                {l.label}
                <span className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 bg-gold-light transition-transform duration-500 group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/menu" className="btn-gold hidden !px-5 !py-3 sm:inline-flex">
              {t.nav.order}
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="relative grid h-11 w-11 place-items-center rounded-full border border-gold/40 text-gold-pale transition hover:bg-gold/10"
              aria-label={`${t.cart.open} (${count} ${t.cart.items})`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" />
                <path d="M9 8V6a3 3 0 0 1 6 0v2" />
              </svg>
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={count}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold-light px-1 text-[10px] font-bold text-espresso"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-full border border-gold/40 md:hidden"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav"
              aria-label="Menú de navegación"
            >
              <span className="relative block h-3 w-5">
                <span className={`absolute left-0 h-px w-5 bg-cream transition-all duration-500 ${menuOpen ? "top-1.5 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-px w-5 bg-cream transition-all duration-500 ${menuOpen ? "top-1.5 -rotate-45" : "top-3"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Móvil"
            className="fixed inset-0 z-40 flex flex-col justify-center bg-espresso px-8 md:hidden"
            initial={{ clipPath: "circle(0% at 92% 4%)" }}
            animate={{ clipPath: "circle(150% at 92% 4%)" }}
            exit={{ clipPath: "circle(0% at 92% 4%)" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <ul className="space-y-4">
              {[{ href: "/", label: t.nav.home }, ...links].map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 + i * 0.06, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link href={l.href} className="font-display text-5xl text-cream">
                    {l.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
            <Link href="/menu" className="btn-gold mt-12 self-start">
              {t.hero.order}
            </Link>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
