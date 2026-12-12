import type { Product, OrderItemModifier } from "./types";

export class PricingError extends Error {}

export interface LineSelection {
  productId: string;
  sizeId: string;
  optionIds: string[];
  quantity: number;
  instructions?: string;
}

export interface PricedLine {
  product: Product;
  sizeLabel: string;
  unitPriceCents: number;
  quantity: number;
  modifiers: OrderItemModifier[];
  instructions: string | null;
  lineTotalCents: number;
}

/**
 * Prices a cart line from trusted product data. Throws PricingError when the
 * selection is not valid (unknown size, unavailable option, missing required group…).
 */
export function priceLine(product: Product, sel: LineSelection): PricedLine {
  if (!product.available) throw new PricingError(`${product.name} no está disponible`);
  const size = product.sizes.find((s) => s.id === sel.sizeId);
  if (!size) throw new PricingError(`Tamaño inválido para ${product.name}`);
  if (!Number.isInteger(sel.quantity) || sel.quantity < 1 || sel.quantity > 50)
    throw new PricingError("Cantidad inválida");

  const chosen = new Set(sel.optionIds);
  const modifiers: OrderItemModifier[] = [];
  let extras = 0;
  let matched = 0;

  for (const group of product.groups.filter((g) => g.active)) {
    const picked = group.options.filter((o) => chosen.has(o.id));
    matched += picked.length;
    if (picked.some((o) => !o.available))
      throw new PricingError(`Opción no disponible en ${group.name_es}`);
    if (group.required && picked.length === 0)
      throw new PricingError(`Elige una opción de ${group.name_es}`);
    if (picked.length > group.max_select)
      throw new PricingError(`Demasiadas opciones en ${group.name_es}`);
    for (const o of picked) {
      extras += o.price_cents;
      modifiers.push({ group: group.name_es, option: o.name_es, price_cents: o.price_cents });
    }
  }
  if (matched !== chosen.size) throw new PricingError("Opción inválida");

  const unit = size.price_cents + extras;
  const instructions = sel.instructions?.trim().slice(0, 200) || null;
  return {
    product,
    sizeLabel: size.label,
    unitPriceCents: unit,
    quantity: sel.quantity,
    modifiers,
    instructions,
    lineTotalCents: unit * sel.quantity,
  };
}

export interface DiscountRule {
  code: string;
  kind: "percent" | "fixed";
  value: number;
  min_subtotal_cents: number;
  max_uses: number | null;
  uses: number;
  starts_at: string | null;
  ends_at: string | null;
  active: boolean;
}

export function discountFor(rule: DiscountRule | null, subtotal: number, now = new Date()): number {
  if (!rule || !rule.active) return 0;
  if (rule.starts_at && new Date(rule.starts_at) > now) return 0;
  if (rule.ends_at && new Date(rule.ends_at) < now) return 0;
  if (rule.max_uses != null && rule.uses >= rule.max_uses) return 0;
  if (subtotal < rule.min_subtotal_cents) return 0;
  const raw = rule.kind === "percent" ? Math.round((subtotal * rule.value) / 100) : rule.value;
  return Math.min(raw, subtotal);
}

export function totals(subtotal: number, discount: number, deliveryFee: number) {
  return {
    subtotal,
    discount,
    deliveryFee,
    total: Math.max(0, subtotal - discount) + deliveryFee,
  };
}
