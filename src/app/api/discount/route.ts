import { NextResponse } from "next/server";
import { z } from "zod";
import { hasServiceRole } from "@/lib/env";
import { findDiscount } from "@/lib/orders";
import { discountFor } from "@/lib/pricing";

const schema = z.object({ code: z.string().trim().toUpperCase().min(1).max(32), subtotal: z.number().int().min(0) });

/** Preview only: the real discount is recomputed at checkout from trusted prices. */
export async function POST(req: Request) {
  if (!hasServiceRole()) return NextResponse.json({ valid: false }, { status: 503 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ valid: false }, { status: 400 });
  const rule = await findDiscount(parsed.data.code);
  const discount = discountFor(rule, parsed.data.subtotal);
  return NextResponse.json({ valid: discount > 0, code: parsed.data.code, discount });
}
