import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { InvalidWebhookSignatureError, WebhookSignatureValidator } from "mercadopago";
import { checkoutSchema } from "@/lib/validation";

const secret = "test-secret";
const sign = (dataId: string, requestId: string, ts: string) =>
  createHmac("sha256", secret).update(`id:${dataId};request-id:${requestId};ts:${ts};`).digest("hex");

describe("Mercado Pago webhook signature (official validator, as used by the route)", () => {
  const ts = String(Date.now());
  it("accepts a correctly signed notification", () => {
    const v1 = sign("123456", "req-1", ts);
    expect(() => WebhookSignatureValidator.validate({ xSignature: `ts=${ts},v1=${v1}`, xRequestId: "req-1", dataId: "123456", secret })).not.toThrow();
  });
  it("rejects a forged or tampered notification", () => {
    const v1 = sign("123456", "req-1", ts);
    expect(() => WebhookSignatureValidator.validate({ xSignature: `ts=${ts},v1=${v1}`, xRequestId: "req-1", dataId: "999999", secret })).toThrow(InvalidWebhookSignatureError);
    expect(() => WebhookSignatureValidator.validate({ xSignature: null, xRequestId: "req-1", dataId: "123456", secret })).toThrow(InvalidWebhookSignatureError);
  });
});

describe("checkout validation", () => {
  const valid = {
    customer: { name: "Ana López", email: "ANA@example.com", phone: "686 123 4567" },
    fulfillment: "pickup",
    items: [{ productId: "biscoff", sizeId: "biscoff-16", optionIds: ["cf-vanilla"], quantity: 1 }],
  };
  it("normalises phone and email", () => {
    const r = checkoutSchema.parse(valid);
    expect(r.customer.phone).toBe("6861234567");
    expect(r.customer.email).toBe("ana@example.com");
  });
  it("strips markup from free text", () => {
    const r = checkoutSchema.parse({ ...valid, notes: "<script>alert(1)</script> poco hielo" });
    expect(r.notes).not.toContain("<");
  });
  it("requires an address for delivery and rejects client-side prices", () => {
    expect(checkoutSchema.safeParse({ ...valid, fulfillment: "delivery" }).success).toBe(false);
    const withPrice = checkoutSchema.parse({ ...valid, items: [{ ...valid.items[0], unitPriceCents: 1 }] });
    expect("unitPriceCents" in withPrice.items[0]).toBe(false);
  });
  it("rejects empty carts and bad phones", () => {
    expect(checkoutSchema.safeParse({ ...valid, items: [] }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...valid, customer: { ...valid.customer, phone: "123" } }).success).toBe(false);
  });
});
