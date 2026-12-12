import { Reveal } from "@/components/ui/Reveal";
import { waLink } from "@/lib/format";
import type { Settings } from "@/lib/types";

const DAYS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

export function Visit({ settings, headingLevel = 2 }: { settings: Settings; headingLevel?: 1 | 2 }) {
  const H = headingLevel === 1 ? "h1" : "h2";
  const mapsQ = settings.maps_query ?? settings.address;
  const tel = settings.phone?.replace(/[^\d+]/g, "");
  return (
    <section className="relative overflow-hidden bg-espresso py-28 sm:py-36" aria-labelledby="visit-title">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 sm:px-8 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
        <Reveal>
          <p className="eyebrow text-gold">Visítanos</p>
          <H id="visit-title" className="font-display mt-4 text-[clamp(2.8rem,6vw,5.2rem)] leading-[0.92] text-cream">
            Te <span className="font-script gold-text">esperamos</span>
          </H>

          <dl className="mt-12 space-y-8">
            <div>
              <dt className="eyebrow text-gold-light/70">Dirección</dt>
              <dd className="font-display mt-2 text-2xl leading-snug text-cream">{settings.address ?? "Próximamente"}</dd>
            </div>
            <div>
              <dt className="eyebrow text-gold-light/70">Pedidos</dt>
              <dd className="mt-2 space-y-1 text-cream/80">
                <p>Ordena en línea para recoger, o haz tu pedido por teléfono o por Instagram.</p>
                {settings.delivery_area_es && <p className="text-sm text-cream/55">Entrega a domicilio: {settings.delivery_area_es.replace(/^El costo de entrega a domicilio/, "el costo")}</p>}
              </dd>
            </div>
            <div>
              <dt className="eyebrow text-gold-light/70">Horario</dt>
              <dd className="mt-2 text-cream/80">
                {settings.hours.length ? (
                  <ul className="grid max-w-xs grid-cols-[auto_1fr] gap-x-6 gap-y-1">
                    {DAYS.map((d, i) => {
                      const h = settings.hours.find((x) => x.day === i);
                      return (
                        <li key={d} className="contents">
                          <span>{d}</span>
                          <span className="text-right">{h ? `${h.open} – ${h.close}` : "Cerrado"}</span>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p>Consulta nuestro horario en Instagram.</p>
                )}
              </dd>
            </div>
          </dl>

          <div className="mt-12 flex flex-wrap gap-3">
            {tel && (
              <a href={`tel:${tel}`} className="btn-gold">
                Llamar · {settings.phone}
              </a>
            )}
            {settings.whatsapp && (
              <a href={waLink(settings.whatsapp, "¡Hola KOVA! Quiero hacer un pedido.")} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                WhatsApp
              </a>
            )}
            <a href={settings.instagram_url} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              Instagram
            </a>
            {mapsQ && (
              <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapsQ)}`} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                Cómo llegar
              </a>
            )}
          </div>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="relative h-[420px] overflow-hidden rounded-[2rem] border border-gold/20 bg-roast shadow-2xl lg:h-full lg:min-h-[560px]">
            {mapsQ ? (
              <iframe
                title="Mapa de KOVA Café"
                src={`https://www.google.com/maps?q=${encodeURIComponent(mapsQ)}&z=16&output=embed`}
                className="absolute inset-0 h-full w-full [filter:grayscale(.35)_sepia(.35)_contrast(1.05)_brightness(.9)]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div className="grid h-full place-items-center text-cream/50">Mapa próximamente</div>
            )}
            <div className="pointer-events-none absolute inset-0 rounded-[2rem] ring-1 ring-inset ring-gold/20" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
