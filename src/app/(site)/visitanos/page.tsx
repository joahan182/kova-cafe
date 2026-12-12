import type { Metadata } from "next";
import { Visit } from "@/components/home/Visit";
import { getSettings } from "@/lib/data";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Visítanos · Ubicación y contacto",
  description: "KOVA Café: Calle Lago de Garda 1215, Jardines del Lago, Mexicali, B.C. Pedidos por teléfono, Instagram o en línea.",
  alternates: { canonical: "/visitanos" },
};

export default async function VisitPage() {
  const settings = await getSettings();
  return (
    <div className="pt-20">
      <Visit settings={settings} headingLevel={1} />
    </div>
  );
}
