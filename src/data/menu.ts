// Fallback copy of supabase/seed.sql, used only when Supabase is not configured
// (local preview). Source: official menu post on @_kovacafe.
import type { Category, GalleryItem, ModifierGroup, Product, Settings } from "@/lib/types";

const coldFoam: ModifierGroup = {
  id: "cold-foam",
  slug: "cold-foam",
  name_es: "Cold foam",
  name_en: "Cold foam",
  required: true,
  max_select: 1,
  sort: 1,
  active: true,
  options: [
    { id: "cf-vanilla", name_es: "Vanilla", name_en: "Vanilla", price_cents: 0, available: true, sort: 1 },
    { id: "cf-caramelo", name_es: "Caramelo", name_en: "Caramel", price_cents: 0, available: true, sort: 2 },
    { id: "cf-biscoff", name_es: "Biscoff", name_en: "Biscoff", price_cents: 0, available: true, sort: 3 },
    { id: "cf-banana", name_es: "Banana", name_en: "Banana", price_cents: 0, available: true, sort: 4 },
  ],
};

const extraShot: ModifierGroup = {
  id: "extra-shot",
  slug: "extra-shot",
  name_es: "Extra shot",
  name_en: "Extra shot",
  required: false,
  max_select: 1,
  sort: 2,
  active: true,
  options: [
    { id: "es-shot", name_es: "Extra shot de espresso", name_en: "Extra espresso shot", price_cents: 1000, available: true, sort: 1 },
  ],
};

const lattes: [string, string, number, number, string | null, boolean][] = [
  ["biscoff", "Biscoff", 6500, 8000, "/images/feed/biscoff-especialidad.jpg", true],
  ["bombon-tostado", "Bombón Tostado", 6500, 8000, "/images/feed/bombon-tostado.jpg", true],
  ["vainilla", "Vainilla", 6000, 7000, null, false],
  ["brown-sugar-cinnamon", "Brown Sugar Cinnamon", 6000, 7000, null, false],
  ["cinnamon-toast-crunch", "Cinnamon Toast Crunch", 6500, 8000, null, false],
  ["duvalin", "Duvalin", 6000, 7000, null, false],
  ["cocoa-puffs", "Cocoa Puffs", 6500, 8000, "/images/feed/latte-cocoa-puffs.jpg", true],
  ["caramel-creme", "Caramel Créme", 6000, 7000, null, false],
  ["pumpkin", "Pumpkin", 6000, 7000, null, false],
];

const products: Product[] = lattes.map(([slug, name, p12, p16, img, featured], i) => ({
  id: slug,
  category_id: "lattes",
  slug,
  name,
  description_es: null,
  description_en: null,
  image_url: img,
  featured,
  available: true,
  sort: i + 1,
  sizes: [
    { id: `${slug}-12`, label: "12 oz", price_cents: p12, sort: 1 },
    { id: `${slug}-16`, label: "16 oz", price_cents: p16, sort: 2 },
  ],
  groups: [coldFoam, extraShot],
}));

export const fallbackMenu: Category[] = [
  { id: "lattes", slug: "lattes", name_es: "Lattes", name_en: "Lattes", sort: 1, products },
];

export const fallbackSettings: Settings = {
  ordering_open: true,
  pickup_enabled: true,
  delivery_enabled: false,
  delivery_fee_cents: 0,
  delivery_min_cents: 0,
  delivery_area_es:
    "El costo de entrega a domicilio varía según la ubicación y el tamaño del pedido. Cotiza por teléfono o por Instagram.",
  delivery_area_en: null,
  address: "Calle Lago de Garda 1215, Jardines del Lago, Mexicali, B.C.",
  maps_query: "Calle Lago de Garda 1215, Jardines del Lago, Mexicali, Baja California, México",
  phone: "+52 442 409 9947",
  whatsapp: null,
  instagram_url: "https://www.instagram.com/_kovacafe/",
  hours: [],
  about_es: null,
  about_en: null,
  notification_email: null,
};

const g = (n: number, file: string, alt_es: string, alt_en: string, collection: string): GalleryItem => ({
  id: file,
  image_url: `/images/feed/${file}.jpg`,
  alt_es,
  alt_en,
  collection,
  sort: n,
  active: true,
});

export const fallbackGallery: GalleryItem[] = [
  g(1, "latte-otono", "Latte de temporada de otoño con galleta y cold foam", "Autumn seasonal latte with cookie and cold foam", "temporada"),
  g(2, "biscoff-especialidad", "Latte Biscoff, especialidad de la casa", "Biscoff latte, house specialty", "cafe"),
  g(3, "bombon-tostado", "Latte Bombón Tostado", "Bombón Tostado latte", "cafe"),
  g(4, "latte-cocoa-puffs", "Latte con cereal de chocolate y cold foam", "Latte topped with chocolate cereal and cold foam", "cafe"),
  g(5, "combo-galletas", "Lattes Cinnamon Toast y Bombón Tostado con galletas", "Cinnamon Toast and Bombón Tostado lattes with cookies", "cafe"),
  g(6, "dos-tamanos", "Vasos KOVA de 12 oz y 16 oz", "KOVA 12 oz and 16 oz cups", "novedades"),
  g(7, "proximamente-donas", "Próximamente en KOVA: donas", "Coming soon to KOVA: donuts", "novedades"),
  g(8, "menu-completo", "Menú KOVA", "KOVA menu", "novedades"),
];
