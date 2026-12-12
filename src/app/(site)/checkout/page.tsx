import type { Metadata } from "next";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { getSettings } from "@/lib/data";
import { hasPayments } from "@/lib/env";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Finalizar pedido", robots: { index: false } };

export default async function CheckoutPage() {
  const settings = await getSettings();
  return (
    <section className="paper min-h-screen pt-32 pb-24">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <h1 className="font-display text-5xl text-ink sm:text-6xl">Finalizar pedido</h1>
        <CheckoutForm
          paymentsEnabled={hasPayments()}
          settings={{
            ordering_open: settings.ordering_open,
            pickup_enabled: settings.pickup_enabled,
            delivery_enabled: settings.delivery_enabled,
            delivery_fee_cents: settings.delivery_fee_cents,
            delivery_min_cents: settings.delivery_min_cents,
            delivery_area_es: settings.delivery_area_es,
            phone: settings.phone,
            address: settings.address,
            instagram_url: settings.instagram_url,
          }}
        />
      </div>
    </section>
  );
}
