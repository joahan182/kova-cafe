import "server-only";
import { fallbackGallery, fallbackMenu, fallbackSettings } from "@/data/menu";
import { hasSupabase } from "./env";
import { supabasePublic } from "./supabase/server";
import type { Category, GalleryItem, ModifierGroup, Product, Settings } from "./types";

const bySort = <T extends { sort: number }>(a: T, b: T) => a.sort - b.sort;

const PRODUCT_SELECT = `
  id, category_id, slug, name, description_es, description_en, image_url, featured, available, sort,
  product_sizes ( id, label, price_cents, sort ),
  product_modifier_groups (
    modifier_groups ( id, slug, name_es, name_en, required, max_select, sort, active,
      modifier_options ( id, name_es, name_en, price_cents, available, sort ) )
  )`;

/* eslint-disable @typescript-eslint/no-explicit-any */
function normalizeProduct(row: any): Product {
  const groups: ModifierGroup[] = (row.product_modifier_groups ?? [])
    .map((pmg: any) => pmg.modifier_groups)
    .filter(Boolean)
    .map((g: any) => ({ ...g, options: [...(g.modifier_options ?? [])].sort(bySort), modifier_options: undefined }))
    .sort(bySort);
  return {
    id: row.id,
    category_id: row.category_id,
    slug: row.slug,
    name: row.name,
    description_es: row.description_es,
    description_en: row.description_en,
    image_url: row.image_url,
    featured: row.featured,
    available: row.available,
    sort: row.sort,
    sizes: [...(row.product_sizes ?? [])].sort(bySort),
    groups,
  };
}

export async function getMenu(): Promise<Category[]> {
  if (!hasSupabase()) return fallbackMenu;
  const { data, error } = await supabasePublic()
    .from("categories")
    .select(`id, slug, name_es, name_en, sort, products ( ${PRODUCT_SELECT} )`)
    .eq("active", true)
    .order("sort");
  if (error) throw new Error(`No se pudo cargar el menú: ${error.message}`);
  return (data ?? []).map((c: any) => ({
    id: c.id,
    slug: c.slug,
    name_es: c.name_es,
    name_en: c.name_en,
    sort: c.sort,
    products: (c.products ?? []).map(normalizeProduct).sort(bySort),
  }));
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Trusted product data for pricing. Only valid when Supabase is configured. */
export async function getProductsByIds(ids: string[]): Promise<Map<string, Product>> {
  const { data, error } = await supabasePublic().from("products").select(PRODUCT_SELECT).in("id", ids);
  if (error) throw new Error(error.message);
  return new Map((data ?? []).map((r) => [r.id as string, normalizeProduct(r)]));
}

export async function getSettings(): Promise<Settings> {
  if (!hasSupabase()) return fallbackSettings;
  const { data, error } = await supabasePublic().from("settings").select("*").eq("id", 1).single();
  if (error || !data) return fallbackSettings;
  return { ...fallbackSettings, ...data, hours: Array.isArray(data.hours) ? data.hours : [] };
}

export async function getGallery(): Promise<GalleryItem[]> {
  if (!hasSupabase()) return fallbackGallery;
  const { data, error } = await supabasePublic()
    .from("gallery_items")
    .select("*")
    .eq("active", true)
    .order("sort");
  if (error) return fallbackGallery;
  return data as GalleryItem[];
}
