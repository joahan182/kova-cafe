import type { Locale } from "./types";

export const TIME_ZONE = "America/Tijuana";

const mxnWhole = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const mxnCents = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 6500 → "$65" ; 6550 → "$65.50" */
export function formatMXN(cents: number): string {
  return (cents % 100 === 0 ? mxnWhole : mxnCents).format(cents / 100);
}

export function formatDateTime(iso: string, locale: Locale = "es"): string {
  return new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en-US", {
    timeZone: TIME_ZONE,
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

/** Calendar day (YYYY-MM-DD) of an instant, in Mexicali time. */
export function dayKey(iso: string | Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(typeof iso === "string" ? new Date(iso) : iso);
}

export function monthKey(iso: string | Date): string {
  return dayKey(iso).slice(0, 7);
}

export function waLink(whatsapp: string, text?: string): string {
  const digits = whatsapp.replace(/\D/g, "");
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Converts a wall-clock time in Mexicali ("2026-12-24", "23:59:59") to a UTC ISO string, DST-aware. */
export function mexicaliToUtc(date: string, time = "00:00:00"): string {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm, ss] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, hh, mm, ss || 0);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(new Date(guess));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asLocal = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return new Date(guess - (asLocal - guess)).toISOString();
}
