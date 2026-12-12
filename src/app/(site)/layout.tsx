import { CartDrawer } from "@/components/cart/CartDrawer";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { DictProvider } from "@/components/ui/DictProvider";
import { getSettings } from "@/lib/data";
import { getDict } from "@/lib/locale";
import { SITE } from "@/lib/site";

const DAY_SCHEMA = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ t }, settings] = await Promise.all([getDict(), getSettings()]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CafeOrCoffeeShop",
    name: SITE.name,
    url: SITE.url,
    image: `${SITE.url}/images/og.jpg`,
    logo: `${SITE.url}/brand/icon-512.png`,
    servesCuisine: "Café",
    priceRange: "$",
    currenciesAccepted: "MXN",
    hasMenu: `${SITE.url}/menu`,
    sameAs: [settings.instagram_url],
    ...(settings.phone && { telephone: settings.phone }),
    address: {
      "@type": "PostalAddress",
      ...(settings.address && { streetAddress: settings.address.split(",").slice(0, 2).join(",").trim() }),
      addressLocality: "Mexicali",
      addressRegion: "Baja California",
      addressCountry: "MX",
    },
    ...(settings.hours.length > 0 && {
      openingHoursSpecification: settings.hours.map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: DAY_SCHEMA[h.day],
        opens: h.open,
        closes: h.close,
      })),
    }),
  };

  return (
    <DictProvider dict={t}>
      <a href="#contenido" className="sr-only z-[100] rounded bg-gold px-4 py-2 text-espresso focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Saltar al contenido
      </a>
      <SmoothScroll />
      <Header />
      <main id="contenido">{children}</main>
      <Footer settings={settings} />
      <CartDrawer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </DictProvider>
  );
}
