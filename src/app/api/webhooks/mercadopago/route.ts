import { NextResponse } from "next/server";
import { InvalidWebhookSignatureError, WebhookSignatureValidator } from "mercadopago";
import { env, hasPayments } from "@/lib/env";
import { syncPayment } from "@/lib/orders";

/**
 * Mercado Pago webhook. Orders are only marked as paid here (or by the
 * server-side reconciliation on the order page), after the signature is
 * verified and the payment is re-fetched from Mercado Pago's API.
 */
export async function POST(req: Request) {
  if (!hasPayments()) return NextResponse.json({ error: "not configured" }, { status: 503 });

  const url = new URL(req.url);
  const body = (await req.json().catch(() => ({}))) as { type?: string; action?: string; data?: { id?: string | number } };
  const type = url.searchParams.get("type") ?? body.type;
  const dataId = url.searchParams.get("data.id") ?? (body.data?.id != null ? String(body.data.id) : null);

  try {
    WebhookSignatureValidator.validate({
      xSignature: req.headers.get("x-signature"),
      xRequestId: req.headers.get("x-request-id"),
      dataId,
      secret: env.mpWebhookSecret,
    });
  } catch (e) {
    if (e instanceof InvalidWebhookSignatureError) {
      console.warn("[mp-webhook] rejected signature", e.reason, e.requestId);
      return NextResponse.json({ error: "invalid signature" }, { status: 401 });
    }
    throw e;
  }

  if (type !== "payment" || !dataId || !/^\d+$/.test(dataId)) {
    return NextResponse.json({ ok: true, ignored: type ?? "unknown" });
  }

  try {
    const result = await syncPayment(dataId);
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    console.error("[mp-webhook] processing failed", dataId, e);
    // Non-2xx makes Mercado Pago retry the notification later.
    return NextResponse.json({ error: "processing failed" }, { status: 500 });
  }
}
