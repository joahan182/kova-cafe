// Server-side configuration checks. Never import this file from client components.
import "server-only";

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
  mpAccessToken: process.env.MERCADOPAGO_ACCESS_TOKEN ?? "",
  mpWebhookSecret: process.env.MERCADOPAGO_WEBHOOK_SECRET ?? "",
  resendKey: process.env.RESEND_API_KEY ?? "",
  emailFrom: process.env.EMAIL_FROM ?? "",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, ""),
};

export const hasSupabase = () => Boolean(env.supabaseUrl && env.supabaseAnonKey);
export const hasServiceRole = () => hasSupabase() && Boolean(env.supabaseServiceKey);
export const hasPayments = () => hasServiceRole() && Boolean(env.mpAccessToken && env.mpWebhookSecret);
export const hasEmail = () => Boolean(env.resendKey && env.emailFrom);
