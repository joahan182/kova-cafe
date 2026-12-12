"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { OrderStatus, PaymentStatus } from "@/lib/types";
import { useCart } from "./store";

const STATUS: Record<OrderStatus, string> = {
  pending_payment: "Esperando pago",
  received: "Recibido",
  accepted: "Aceptado",
  preparing: "En preparación",
  ready: "¡Listo para recoger!",
  completed: "Entregado",
  cancelled: "Cancelado",
  rejected: "Rechazado",
};
const STEPS: OrderStatus[] = ["received", "accepted", "preparing", "ready", "completed"];

export function OrderLive({ id, token, initialStatus, initialPayment }: { id: string; token: string; initialStatus: OrderStatus; initialPayment: PaymentStatus }) {
  const [status, setStatus] = useState(initialStatus);
  const [payment, setPayment] = useState(initialPayment);
  const clear = useCart((s) => s.clear);
  const done = ["completed", "cancelled", "rejected"].includes(status) || ["rejected", "cancelled", "refunded"].includes(payment);

  useEffect(() => {
    if (payment === "approved") clear();
  }, [payment, clear]);

  useEffect(() => {
    if (done) return;
    const timer = setInterval(async () => {
      const res = await fetch(`/api/orders/${id}?t=${token}`, { cache: "no-store" });
      if (!res.ok) return;
      const d = await res.json();
      setStatus(d.status);
      setPayment(d.payment_status);
    }, payment === "approved" ? 20000 : 4000);
    return () => clearInterval(timer);
  }, [id, token, done, payment]);

  const failed = ["rejected", "cancelled"].includes(payment);
  const paid = payment === "approved";
  const stepIndex = STEPS.indexOf(status);

  return (
    <div className="text-center" aria-live="polite">
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 14 }}
        className={`mx-auto grid h-24 w-24 place-items-center rounded-full text-4xl ${paid ? "bg-gold text-espresso" : failed ? "bg-red-100 text-red-700" : "bg-ink/5 text-cocoa"}`}
      >
        {paid ? "✓" : failed ? "✕" : <span className="h-8 w-8 animate-spin rounded-full border-2 border-current border-t-transparent" />}
      </motion.div>
      <h1 className="font-display mt-6 text-5xl text-ink">
        {paid ? "¡Gracias por tu pedido!" : failed ? "El pago no se completó" : "Estamos confirmando tu pago…"}
      </h1>
      <p className="mt-3 text-cocoa">
        {paid
          ? "Pago confirmado. Te enviamos la confirmación por correo."
          : failed
            ? "No se realizó ningún cargo confirmado. Puedes intentar de nuevo desde el menú."
            : "Esto puede tardar unos segundos. No cierres esta página."}
      </p>
      {paid && (
        <ol className="mx-auto mt-10 flex max-w-lg justify-between gap-2" aria-label="Estado del pedido">
          {STEPS.map((s, i) => (
            <li key={s} className="flex flex-1 flex-col items-center gap-2 text-[11px] tracking-wide text-cocoa uppercase">
              <span className={`h-2 w-full rounded-full ${i <= stepIndex ? "bg-gold" : "bg-ink/10"}`} />
              <span className={i === stepIndex ? "font-bold text-ink" : ""}>{STATUS[s]}</span>
            </li>
          ))}
        </ol>
      )}
      {(status === "cancelled" || status === "rejected") && <p className="mt-6 font-semibold text-red-800">Pedido {STATUS[status].toLowerCase()}. Contáctanos si tienes dudas.</p>}
    </div>
  );
}
