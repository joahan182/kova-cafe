import { z } from "zod";

const clean = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((s) => s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F<>]/g, ""));

export const checkoutSchema = z
  .object({
    customer: z.object({
      name: clean(80).pipe(z.string().min(2)),
      email: z.string().trim().toLowerCase().email().max(120),
      phone: z
        .string()
        .transform((s) => s.replace(/\D/g, ""))
        .pipe(z.string().regex(/^(52)?\d{10}$/, "Teléfono de 10 dígitos")),
    }),
    fulfillment: z.enum(["pickup", "delivery"]),
    address: clean(240).optional(),
    notes: clean(300).optional(),
    discountCode: z.string().trim().toUpperCase().max(32).optional(),
    items: z
      .array(
        z.object({
          productId: z.string().min(1).max(64),
          sizeId: z.string().min(1).max(64),
          optionIds: z.array(z.string().max(64)).max(12),
          quantity: z.number().int().min(1).max(50),
          instructions: clean(200).optional(),
        }),
      )
      .min(1)
      .max(30),
  })
  .refine((v) => v.fulfillment === "pickup" || (v.address && v.address.length >= 8), {
    message: "Dirección de entrega requerida",
    path: ["address"],
  });

export type CheckoutInput = z.infer<typeof checkoutSchema>;
