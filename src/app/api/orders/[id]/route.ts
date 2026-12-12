import { NextResponse } from "next/server";
import { hasServiceRole } from "@/lib/env";
import { getOrderForCustomer } from "@/lib/orders";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!hasServiceRole()) return NextResponse.json({ error: "not configured" }, { status: 503 });
  const { id } = await params;
  const token = new URL(req.url).searchParams.get("t") ?? "";
  const order = await getOrderForCustomer(id, token);
  if (!order) return NextResponse.json({ error: "not found" }, { status: 404 });
  return NextResponse.json(
    { status: order.status, payment_status: order.payment_status },
    { headers: { "Cache-Control": "no-store" } },
  );
}
