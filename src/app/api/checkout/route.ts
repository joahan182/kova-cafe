import { NextResponse } from "next/server";
import { hasPayments } from "@/lib/env";
import { CheckoutError, createCheckout } from "@/lib/orders";
import { checkoutSchema } from "@/lib/validation";

export async function POST(req: Request) {
  if (!hasPayments()) {
    return NextResponse.json(
      { error: "Los pagos en línea aún no están activados. Haz tu pedido por teléfono o Instagram." },
      { status: 503 },
    );
  }
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida" }, { status: 400 });
  }
  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Datos inválidos" }, { status: 400 });
  }
  try {
    const result = await createCheckout(parsed.data);
    return NextResponse.json(result);
  } catch (e) {
    if (e instanceof CheckoutError) return NextResponse.json({ error: e.message }, { status: e.status });
    console.error("[checkout]", e);
    return NextResponse.json({ error: "No pudimos iniciar el pago. Intenta de nuevo." }, { status: 500 });
  }
}
