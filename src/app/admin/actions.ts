"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { mexicaliToUtc } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/types";

const pesosToCents = (v: FormDataEntryValue | null) => {
  const n = Number(String(v ?? "").replace(/[$,\s]/g, ""));
  if (!Number.isFinite(n) || n < 0 || n > 100000) throw new Error("Precio inválido");
  return Math.round(n * 100);
};
const str = (v: FormDataEntryValue | null, max = 500) => {
  const s = String(v ?? "").trim().slice(0, max);
  return s.length ? s : null;
};
const slugify = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

const refreshPublic = () => {
  revalidatePath("/", "layout");
};

// ---------------------------------------------------------------- orders
export async function setOrderStatus(formData: FormData) {
  const { supabase, user } = await requireAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const status = z.enum(ORDER_STATUSES).parse(formData.get("status"));
  if (status === "pending_payment") throw new Error("Estado no permitido");
  const { data: order } = await supabase.from("orders").select("payment_status").eq("id", id).single();
  if (!order) throw new Error("Pedido no encontrado");
  if (order.payment_status !== "approved" && !["cancelled", "rejected"].includes(status))
    throw new Error("Solo se pueden preparar pedidos pagados");
  const { error } = await supabase.from("orders").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  await supabase.from("order_status_history").insert({ order_id: id, status, changed_by: user.id });
  revalidatePath("/admin");
  revalidatePath(`/admin/pedidos/${id}`);
}

// ---------------------------------------------------------------- menu
export async function saveProduct(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData.get("id"), 40);
  const name = z.string().min(2).max(60).parse(str(formData.get("name"), 60));
  const record = {
    name,
    category_id: z.string().uuid().parse(formData.get("category_id")),
    description_es: str(formData.get("description_es")),
    description_en: str(formData.get("description_en")),
    image_url: str(formData.get("image_url"), 600),
    featured: formData.get("featured") === "on",
    available: formData.get("available") === "on",
    sort: Number(formData.get("sort") ?? 0) || 0,
  };

  let productId = id;
  if (id) {
    const { error } = await supabase.from("products").update(record).eq("id", id);
    if (error) throw new Error(error.message);
  } else {
    const { data, error } = await supabase
      .from("products")
      .insert({ ...record, slug: `${slugify(name)}-${Date.now().toString(36)}` })
      .select("id")
      .single();
    if (error) throw new Error(error.message);
    productId = data.id;
  }

  // sizes: rows named size_label_N / size_price_N / size_id_N
  const sizes: { id: string | null; label: string; price_cents: number; sort: number }[] = [];
  for (let i = 0; i < 6; i++) {
    const label = str(formData.get(`size_label_${i}`), 20);
    if (!label) continue;
    sizes.push({ id: str(formData.get(`size_id_${i}`), 40), label, price_cents: pesosToCents(formData.get(`size_price_${i}`)), sort: i + 1 });
  }
  if (sizes.length === 0) throw new Error("Agrega al menos un tamaño con precio");
  const keep = sizes.filter((s) => s.id).map((s) => s.id!);
  const { data: existing } = await supabase.from("product_sizes").select("id").eq("product_id", productId!);
  const toDelete = (existing ?? []).map((r) => r.id).filter((x) => !keep.includes(x));
  if (toDelete.length) await supabase.from("product_sizes").delete().in("id", toDelete);
  for (const s of sizes) {
    if (s.id) await supabase.from("product_sizes").update({ label: s.label, price_cents: s.price_cents, sort: s.sort }).eq("id", s.id);
    else await supabase.from("product_sizes").insert({ product_id: productId, label: s.label, price_cents: s.price_cents, sort: s.sort });
  }

  // modifier groups
  const groups = formData.getAll("groups").map(String);
  await supabase.from("product_modifier_groups").delete().eq("product_id", productId!);
  if (groups.length) await supabase.from("product_modifier_groups").insert(groups.map((g) => ({ product_id: productId, group_id: g })));

  refreshPublic();
  redirect("/admin/menu");
}

export async function toggleProduct(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const available = formData.get("available") === "true";
  await supabase.from("products").update({ available }).eq("id", id);
  refreshPublic();
  revalidatePath("/admin/menu");
}

export async function deleteProduct(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refreshPublic();
  redirect("/admin/menu");
}

export async function saveCategory(formData: FormData) {
  const { supabase } = await requireAdmin();
  const name = z.string().min(2).max(40).parse(str(formData.get("name_es"), 40));
  await supabase.from("categories").insert({ slug: slugify(name), name_es: name, name_en: str(formData.get("name_en"), 40) ?? name, sort: 99 });
  refreshPublic();
  revalidatePath("/admin/menu");
}

export async function saveOption(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = str(formData.get("id"), 40);
  const record = {
    name_es: z.string().min(1).max(40).parse(str(formData.get("name_es"), 40)),
    name_en: str(formData.get("name_en"), 40) ?? String(formData.get("name_es")),
    price_cents: pesosToCents(formData.get("price")),
    available: formData.get("available") === "on",
  };
  if (id) await supabase.from("modifier_options").update(record).eq("id", id);
  else await supabase.from("modifier_options").insert({ ...record, group_id: z.string().uuid().parse(formData.get("group_id")), sort: 99 });
  refreshPublic();
  revalidatePath("/admin/menu");
}

// ---------------------------------------------------------------- discounts
export async function saveDiscount(formData: FormData) {
  const { supabase } = await requireAdmin();
  const kind = z.enum(["percent", "fixed"]).parse(formData.get("kind"));
  const rawValue = Number(formData.get("value"));
  const value = kind === "percent" ? z.number().int().min(1).max(100).parse(rawValue) : pesosToCents(formData.get("value"));
  const maxUses = Number(formData.get("max_uses"));
  const { error } = await supabase.from("discount_codes").insert({
    code: z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{3,32}$/, "Código: 3–32 letras o números").parse(formData.get("code")),
    kind,
    value,
    min_subtotal_cents: formData.get("min_subtotal") ? pesosToCents(formData.get("min_subtotal")) : 0,
    max_uses: maxUses > 0 ? Math.floor(maxUses) : null,
    starts_at: str(formData.get("starts_at"), 30) ? mexicaliToUtc(String(formData.get("starts_at")), "00:00:00") : null,
    ends_at: str(formData.get("ends_at"), 30) ? mexicaliToUtc(String(formData.get("ends_at")), "23:59:59") : null,
  });
  if (error) throw new Error(error.code === "23505" ? "Ese código ya existe" : error.message);
  revalidatePath("/admin/descuentos");
}

export async function toggleDiscount(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("discount_codes").update({ active: formData.get("active") === "true" }).eq("id", z.string().uuid().parse(formData.get("id")));
  revalidatePath("/admin/descuentos");
}

// ---------------------------------------------------------------- gallery
export async function addGalleryItem(formData: FormData) {
  const { supabase } = await requireAdmin();
  await supabase.from("gallery_items").insert({
    image_url: z.string().url().or(z.string().startsWith("/")).parse(formData.get("image_url")),
    alt_es: str(formData.get("alt_es"), 200) ?? "Foto de KOVA Café",
    alt_en: str(formData.get("alt_en"), 200) ?? "",
    collection: z.enum(["cafe", "temporada", "novedades"]).parse(formData.get("collection")),
    sort: Number(formData.get("sort") ?? 99) || 99,
  });
  refreshPublic();
  revalidatePath("/admin/galeria");
}

export async function updateGalleryItem(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = z.string().uuid().parse(formData.get("id"));
  if (formData.get("_delete") === "1") {
    await supabase.from("gallery_items").delete().eq("id", id);
  } else {
    await supabase
      .from("gallery_items")
      .update({
        alt_es: str(formData.get("alt_es"), 200) ?? "",
        collection: z.enum(["cafe", "temporada", "novedades"]).parse(formData.get("collection")),
        sort: Number(formData.get("sort") ?? 0) || 0,
        active: formData.get("active") === "on",
      })
      .eq("id", id);
  }
  refreshPublic();
  revalidatePath("/admin/galeria");
}

// ---------------------------------------------------------------- settings
const timeRe = /^([01]\d|2[0-3]):[0-5]\d$/;

export async function saveSettings(formData: FormData) {
  const { supabase, role } = await requireAdmin();
  if (role !== "owner") throw new Error("Solo el dueño puede cambiar los ajustes");
  const hours = [0, 1, 2, 3, 4, 5, 6]
    .filter((d) => formData.get(`open_${d}`) && formData.get(`close_${d}`) && formData.get(`closed_${d}`) !== "on")
    .map((d) => ({ day: d, open: z.string().regex(timeRe).parse(formData.get(`open_${d}`)), close: z.string().regex(timeRe).parse(formData.get(`close_${d}`)) }));
  const email = str(formData.get("notification_email"), 120);
  const { error } = await supabase
    .from("settings")
    .update({
      ordering_open: formData.get("ordering_open") === "on",
      pickup_enabled: formData.get("pickup_enabled") === "on",
      delivery_enabled: formData.get("delivery_enabled") === "on",
      delivery_fee_cents: pesosToCents(formData.get("delivery_fee")),
      delivery_min_cents: pesosToCents(formData.get("delivery_min")),
      delivery_area_es: str(formData.get("delivery_area_es")),
      address: str(formData.get("address"), 200),
      maps_query: str(formData.get("maps_query"), 200),
      phone: str(formData.get("phone"), 30),
      whatsapp: str(formData.get("whatsapp"), 30),
      instagram_url: z.string().url().parse(formData.get("instagram_url")),
      about_es: str(formData.get("about_es"), 3000),
      notification_email: email ? z.string().email().parse(email) : null,
      hours,
    })
    .eq("id", 1);
  if (error) throw new Error(error.message);
  refreshPublic();
  revalidatePath("/admin/ajustes");
}

export async function signOut() {
  const { supabase } = await requireAdmin();
  await supabase.auth.signOut();
  redirect("/admin/login");
}
