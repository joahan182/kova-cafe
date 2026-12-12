import "server-only";
import { redirect } from "next/navigation";
import { hasSupabase } from "./env";
import { supabaseServer } from "./supabase/server";

/** Verifies the session server-side (never trusts the cookie alone) and the admin role. */
export async function requireAdmin() {
  if (!hasSupabase()) redirect("/admin/login?setup=1");
  const supabase = await supabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: admin } = await supabase.from("admin_users").select("role").eq("user_id", user.id).maybeSingle();
  if (!admin) redirect("/admin/login?denied=1");
  return { supabase, user, role: admin.role as "owner" | "staff" };
}
