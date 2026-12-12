import type { OrderStatus, PaymentStatus } from "@/lib/types";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_payment: "Esperando pago",
  received: "Nuevo",
  accepted: "Aceptado",
  preparing: "Preparando",
  ready: "Listo",
  completed: "Entregado",
  cancelled: "Cancelado",
  rejected: "Rechazado",
};
export const PAYMENT_LABEL: Record<PaymentStatus, string> = {
  pending: "Pendiente",
  in_process: "En proceso",
  approved: "Pagado",
  rejected: "Rechazado",
  cancelled: "Cancelado",
  refunded: "Reembolsado",
  charged_back: "Contracargo",
};
const STATUS_STYLE: Record<OrderStatus, string> = {
  pending_payment: "bg-stone-100 text-stone-600",
  received: "bg-amber-100 text-amber-900 ring-2 ring-amber-400",
  accepted: "bg-sky-100 text-sky-900",
  preparing: "bg-indigo-100 text-indigo-900",
  ready: "bg-emerald-100 text-emerald-900",
  completed: "bg-stone-200 text-stone-700",
  cancelled: "bg-red-100 text-red-800",
  rejected: "bg-red-100 text-red-800",
};

export function StatusPill({ status }: { status: OrderStatus }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[status]}`}>{STATUS_LABEL[status]}</span>;
}
export function PaymentPill({ status }: { status: PaymentStatus }) {
  const ok = status === "approved";
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${ok ? "bg-emerald-600 text-white" : status === "pending" || status === "in_process" ? "bg-stone-100 text-stone-600" : "bg-red-600 text-white"}`}>
      {PAYMENT_LABEL[status]}
    </span>
  );
}
export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-ink/10 bg-white p-5 shadow-sm ${className}`}>{children}</div>;
}
export function PageTitle({ children, sub }: { children: React.ReactNode; sub?: string }) {
  return (
    <div className="mb-6">
      <h1 className="font-display text-4xl">{children}</h1>
      {sub && <p className="mt-1 text-sm text-cocoa">{sub}</p>}
    </div>
  );
}
