export type Locale = "es" | "en";

export interface ModifierOption {
  id: string;
  name_es: string;
  name_en: string;
  price_cents: number;
  available: boolean;
  sort: number;
}

export interface ModifierGroup {
  id: string;
  slug: string;
  name_es: string;
  name_en: string;
  required: boolean;
  max_select: number;
  sort: number;
  active: boolean;
  options: ModifierOption[];
}

export interface ProductSize {
  id: string;
  label: string;
  price_cents: number;
  sort: number;
}

export interface Product {
  id: string;
  category_id: string;
  slug: string;
  name: string;
  description_es: string | null;
  description_en: string | null;
  image_url: string | null;
  featured: boolean;
  available: boolean;
  sort: number;
  sizes: ProductSize[];
  groups: ModifierGroup[];
}

export interface Category {
  id: string;
  slug: string;
  name_es: string;
  name_en: string;
  sort: number;
  products: Product[];
}

export interface HoursEntry {
  day: number; // 0 = domingo … 6 = sábado
  open: string; // "08:00"
  close: string; // "20:00"
}

export interface Settings {
  ordering_open: boolean;
  pickup_enabled: boolean;
  delivery_enabled: boolean;
  delivery_fee_cents: number;
  delivery_min_cents: number;
  delivery_area_es: string | null;
  delivery_area_en: string | null;
  address: string | null;
  maps_query: string | null;
  phone: string | null;
  whatsapp: string | null;
  instagram_url: string;
  hours: HoursEntry[];
  about_es: string | null;
  about_en: string | null;
  notification_email: string | null;
}

export interface GalleryItem {
  id: string;
  image_url: string;
  alt_es: string;
  alt_en: string;
  collection: string;
  sort: number;
  active: boolean;
}

export const ORDER_STATUSES = [
  "pending_payment",
  "received",
  "accepted",
  "preparing",
  "ready",
  "completed",
  "cancelled",
  "rejected",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export type PaymentStatus =
  | "pending"
  | "in_process"
  | "approved"
  | "rejected"
  | "cancelled"
  | "refunded"
  | "charged_back";

export interface OrderItemModifier {
  group: string;
  option: string;
  price_cents: number;
}

export interface OrderItem {
  id: string;
  product_name: string;
  size_label: string;
  unit_price_cents: number;
  quantity: number;
  modifiers: OrderItemModifier[];
  instructions: string | null;
  line_total_cents: number;
}

export interface Order {
  id: string;
  order_number: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  fulfillment: "pickup" | "delivery";
  delivery_address: string | null;
  notes: string | null;
  subtotal_cents: number;
  discount_cents: number;
  delivery_fee_cents: number;
  total_cents: number;
  discount_code: string | null;
  status: OrderStatus;
  payment_status: PaymentStatus;
  mp_payment_id: string | null;
  paid_at: string | null;
  created_at: string;
  order_items?: OrderItem[];
}
