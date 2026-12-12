import Link from "next/link";
import type { Settings } from "@/lib/types";
import { LogoSeal } from "@/components/ui/Logo";

export function Footer({ settings }: { settings: Settings }) {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-gold/15 bg-espresso">
      <div className="pointer-events-none absolute -bottom-[0.18em] left-1/2 -translate-x-1/2 select-none font-display text-[38vw] leading-none text-gold/[0.04]" aria-hidden>
        Kova
      </div>
      <div className="relative mx-auto grid max-w-7xl gap-12 px-6 py-20 sm:px-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <LogoSeal size={88} />
          <p className="font-display mt-6 max-w-sm text-3xl leading-tight text-cream">
            Hecho para <span className="font-script text-gold-light">endulzar</span> tus días.
          </p>
        </div>
        <div>
          <h2 className="eyebrow mb-5 text-gold">Visítanos</h2>
          <address className="space-y-2 text-sm leading-relaxed text-cream/70 not-italic">
            {settings.address && <p>{settings.address}</p>}
            {settings.phone && (
              <p>
                <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-gold-light">
                  {settings.phone}
                </a>
              </p>
            )}
          </address>
        </div>
        <div>
          <h2 className="eyebrow mb-5 text-gold">Síguenos</h2>
          <ul className="space-y-2 text-sm text-cream/70">
            <li>
              <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="hover:text-gold-light">
                Instagram · @_kovacafe
              </a>
            </li>
            <li><Link href="/menu" className="hover:text-gold-light">Menú</Link></li>
            <li><Link href="/galeria" className="hover:text-gold-light">Galería</Link></li>
          </ul>
        </div>
      </div>
      <div className="relative mx-auto flex max-w-7xl flex-col gap-2 border-t border-gold/10 px-6 py-6 text-xs text-cream/40 sm:flex-row sm:justify-between sm:px-8">
        <p>© {year} KOVA Café · Mexicali, Baja California. Todos los derechos reservados.</p>
        <p>Precios en pesos mexicanos (MXN).</p>
      </div>
    </footer>
  );
}
