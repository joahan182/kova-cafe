import { describe, expect, it } from "vitest";
import { fallbackMenu } from "@/data/menu";
import { discountFor, priceLine, PricingError, totals } from "@/lib/pricing";

const biscoff = fallbackMenu[0].products.find((p) => p.slug === "biscoff")!;
const vainilla = fallbackMenu[0].products.find((p) => p.slug === "vainilla")!;

describe("priceLine", () => {
  it("prices a 16 oz Biscoff with cold foam and extra shot from the real menu", () => {
    const l = priceLine(biscoff, { productId: "biscoff", sizeId: "biscoff-16", optionIds: ["cf-caramelo", "es-shot"], quantity: 2 });
    expect(l.unitPriceCents).toBe(8000 + 1000);
    expect(l.lineTotalCents).toBe(18000);
    expect(l.modifiers.map((m) => m.option)).toEqual(["Caramelo", "Extra shot de espresso"]);
  });

  it("uses menu prices: Vainilla 12 oz is $60", () => {
    expect(priceLine(vainilla, { productId: "vainilla", sizeId: "vainilla-12", optionIds: ["cf-vanilla"], quantity: 1 }).unitPriceCents).toBe(6000);
  });

  it("requires a cold foam choice", () => {
    expect(() => priceLine(biscoff, { productId: "biscoff", sizeId: "biscoff-12", optionIds: [], quantity: 1 })).toThrow(PricingError);
  });

  it("rejects two cold foams, foreign options, foreign sizes and bad quantities", () => {
    const base = { productId: "biscoff", sizeId: "biscoff-12", quantity: 1 };
    expect(() => priceLine(biscoff, { ...base, optionIds: ["cf-vanilla", "cf-banana"] })).toThrow(PricingError);
    expect(() => priceLine(biscoff, { ...base, optionIds: ["cf-vanilla", "made-up"] })).toThrow(PricingError);
    expect(() => priceLine(biscoff, { ...base, sizeId: "vainilla-12", optionIds: ["cf-vanilla"] })).toThrow(PricingError);
    expect(() => priceLine(biscoff, { ...base, quantity: 0, optionIds: ["cf-vanilla"] })).toThrow(PricingError);
    expect(() => priceLine(biscoff, { ...base, quantity: 1.5, optionIds: ["cf-vanilla"] })).toThrow(PricingError);
  });

  it("rejects unavailable products", () => {
    expect(() => priceLine({ ...biscoff, available: false }, { productId: "biscoff", sizeId: "biscoff-12", optionIds: ["cf-vanilla"], quantity: 1 })).toThrow(PricingError);
  });
});

describe("discounts", () => {
  const rule = { code: "KOVA10", kind: "percent" as const, value: 10, min_subtotal_cents: 0, max_uses: null, uses: 0, starts_at: null, ends_at: null, active: true };
  it("applies percent and fixed discounts", () => {
    expect(discountFor(rule, 13000)).toBe(1300);
    expect(discountFor({ ...rule, kind: "fixed", value: 2000 }, 13000)).toBe(2000);
  });
  it("never exceeds the subtotal", () => {
    expect(discountFor({ ...rule, kind: "fixed", value: 99999 }, 6000)).toBe(6000);
  });
  it("respects minimum, usage limit, dates and active flag", () => {
    expect(discountFor({ ...rule, min_subtotal_cents: 20000 }, 13000)).toBe(0);
    expect(discountFor({ ...rule, max_uses: 5, uses: 5 }, 13000)).toBe(0);
    expect(discountFor({ ...rule, ends_at: "2000-01-01T00:00:00Z" }, 13000)).toBe(0);
    expect(discountFor({ ...rule, starts_at: "2999-01-01T00:00:00Z" }, 13000)).toBe(0);
    expect(discountFor({ ...rule, active: false }, 13000)).toBe(0);
  });
  it("computes totals", () => {
    expect(totals(13000, 1300, 0).total).toBe(11700);
    expect(totals(13000, 0, 3000).total).toBe(16000);
  });
});
