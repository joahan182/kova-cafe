import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, Pinyon_Script } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const sans = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const script = Pinyon_Script({ subsets: ["latin"], weight: "400", variable: "--font-script", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "KOVA Café · Cafetería en Mexicali | Lattes con cold foam",
    template: "%s · KOVA Café Mexicali",
  },
  description: SITE.description,
  keywords: ["KOVA Café Mexicali", "cafetería en Mexicali", "café en Mexicali", "coffee shop Mexicali", "specialty coffee Mexicali", "latte Biscoff Mexicali", "cold foam Mexicali"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: SITE.url,
    siteName: SITE.name,
    title: "KOVA Café · Mexicali",
    description: SITE.tagline,
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "KOVA Café" }],
  },
  twitter: { card: "summary_large_image", title: "KOVA Café · Mexicali", description: SITE.tagline, images: ["/images/og.jpg"] },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#120e0b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${display.variable} ${sans.variable} ${script.variable}`}>
      <body>{children}</body>
    </html>
  );
}
