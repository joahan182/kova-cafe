import "server-only";
import { MercadoPagoConfig, Payment, Preference } from "mercadopago";
import { env } from "./env";

let config: MercadoPagoConfig | null = null;
function mp() {
  config ??= new MercadoPagoConfig({ accessToken: env.mpAccessToken, options: { timeout: 10000 } });
  return config;
}

export interface PreferenceInput {
  orderId: string;
  orderNumber: number;
  token: string;
  totalCents: number;
  summary: string;
  payer: { name: string; email: string };
}

export async function createPreference(input: PreferenceInput) {
  const orderUrl = `${env.siteUrl}/pedido/${input.orderId}?t=${input.token}`;
  const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();
  return new Preference(mp()).create({
    body: {
      items: [
        {
          id: input.orderId,
          title: `KOVA Café · Pedido #${input.orderNumber}`,
          description: input.summary.slice(0, 250),
          quantity: 1,
          unit_price: input.totalCents / 100,
          currency_id: "MXN",
        },
      ],
      payer: { name: input.payer.name, email: input.payer.email },
      external_reference: input.orderId,
      notification_url: `${env.siteUrl}/api/webhooks/mercadopago?source_news=webhooks`,
      back_urls: { success: orderUrl, pending: orderUrl, failure: orderUrl },
      auto_return: "approved",
      statement_descriptor: "KOVA CAFE",
      expires: true,
      expiration_date_to: expires,
      metadata: { order_number: input.orderNumber },
    },
    requestOptions: { idempotencyKey: `pref-${input.orderId}` },
  });
}

export async function getPayment(paymentId: string) {
  return new Payment(mp()).get({ id: paymentId });
}
