import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { getLiveOffers, type LiveOffer } from "@/lib/settings";
import type { Category, ProductDetail, StoreProduct } from "@/lib/catalog";

type ListRow = {
  id: string;
  category_id: string | null;
  slug: string;
  name_ar: string;
  name_en: string | null;
  is_new: boolean;
  brand: string | null;
  created_at: string | null;
  product_variants: {
    id: string; size: string | null; color: string | null; color_hex: string | null;
    price: number; sale_price: number | null; stock: number; active: boolean;
  }[];
  product_images: { url: string; sort: number }[];
};

const LIST_SELECT =
  "id, category_id, slug, name_ar, name_en, is_new, brand, created_at, product_variants(id, size, color, color_hex, price, sale_price, stock, active), product_images(url, sort)";

/** Best live offer percent for a product (mirrors the database function offer_percent). */
function pct(offers: LiveOffer[], productId: string, categoryId: string | null, parentId: string | null = null): number {
  let best = 0;
  for (const o of offers) {
    const hit = o.scope === "all" || (o.scope === "category" && !!o.categoryId && (o.categoryId === categoryId || o.categoryId === parentId)) || (o.scope === "products" && o.productIds.includes(productId));
    if (hit && o.percent > best) best = o.percent;
  }
  return best;
}
/** Effective sale price for one variant: the lower of its own sale price and the offer price. */
const withOffer = (price: number, sale: number | null, p: number): number | null => {
  if (p <= 0) return sale;
  const off = Math.round(price * (1 - p / 100) * 100) / 100;
  return sale === null ? off : Math.min(sale, off);
};

async function parents(ids: (string | null)[]): Promise<Map<string, string | null>> {
  const db = createPublicClient();
  const set = [...new Set(ids.filter((x): x is string => !!x))];
  const m = new Map<string, string | null>();
  if (!db || !set.length) return m;
  const { data } = await db.from("categories").select("id, parent_id").in("id", set);
  (data ?? []).forEach((c) => m.set(c.id, c.parent_id));
  return m;
}

async function cards(rows: ListRow[]): Promise<StoreProduct[]> {
  const [offers, par] = await Promise.all([getLiveOffers(), parents(rows.map((r) => r.category_id))]);
  return rows.map((r) => toCard(r, pct(offers, r.id, r.category_id, r.category_id ? par.get(r.category_id) ?? null : null)));
}

function toCard(p: ListRow, offerPct = 0): StoreProduct {
  const variants = p.product_variants.filter((v) => v.active).map((v) => ({ ...v, sale_price: withOffer(Number(v.price), v.sale_price === null ? null : Number(v.sale_price), offerPct) }));
  const prices = variants.map((v) => Number(v.sale_price ?? v.price));
  const original = variants.map((v) => Number(v.price));
  const price = prices.length ? Math.min(...prices) : null;
  const base = original.length ? Math.min(...original) : null;
  const images = [...p.product_images].sort((a, b) => a.sort - b.sort);
  return {
    id: p.id,
    slug: p.slug,
    name: p.name_ar,
    nameEn: p.name_en,
    price,
    salePrice: price !== null && base !== null && price < base ? base : null,
    isNew: p.is_new,
    image: images[0]?.url ?? null,
    images: images.map((i) => i.url),
    brand: p.brand,
    createdAt: p.created_at,
    variants: variants.map((v) => ({
      id: v.id,
      size: v.size,
      color: v.color,
      colorHex: v.color_hex,
      price: Number(v.price),
      salePrice: v.sale_price === null ? null : Number(v.sale_price),
      stock: v.stock,
    })),
  };
}

/** Latest published products. Returns [] when the database is empty or unreachable. */
export async function getLatestProducts(limit = 4): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("products")
    .select(LIST_SELECT)
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return await cards(data as unknown as ListRow[]);
}

export async function getCategory(slug: string): Promise<Category | null> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return null;
  const { data } = await db
    .from("categories")
    .select("id, slug, name_ar, name_en")
    .eq("slug", slug)
    .eq("active", true)
    .maybeSingle();
  return data ? { id: data.id, slug: data.slug, name: data.name_ar, nameEn: data.name_en } : null;
}

export async function getCategoryProducts(categoryId: string): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db
    .from("products")
    .select(LIST_SELECT)
    .eq("status", "published")
    .eq("category_id", categoryId)
    .order("created_at", { ascending: false });
  return await cards((data ?? []) as unknown as ListRow[]);
}

export async function getProduct(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return null;
  const { data } = await db
    .from("products")
    .select(
      "id, slug, name_ar, name_en, description_ar, description_en, is_new, categories(id, slug, name_ar, name_en), product_variants(id, size, color, color_hex, price, sale_price, stock, active), product_images(url, color, sort)",
    )
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  if (!data) return null;
  const row = data as unknown as {
    id: string;
    slug: string;
    name_ar: string;
    name_en: string | null;
    description_ar: string | null;
    description_en: string | null;
    is_new: boolean;
    categories: { id: string; slug: string; name_ar: string; name_en: string | null } | null;
    product_variants: {
      id: string;
      size: string | null;
      color: string | null;
      color_hex: string | null;
      price: number;
      sale_price: number | null;
      stock: number;
      active: boolean;
    }[];
    product_images: { url: string; color: string | null; sort: number }[];
  };
  const [offers, par] = await Promise.all([getLiveOffers(), parents([row.categories?.id ?? null])]);
  const op = pct(offers, row.id, row.categories?.id ?? null, row.categories ? par.get(row.categories.id) ?? null : null);
  return {
    id: row.id,
    slug: row.slug,
    name: row.name_ar,
    nameEn: row.name_en,
    description: row.description_ar,
    descriptionEn: row.description_en,
    isNew: row.is_new,
    category: row.categories
      ? { id: row.categories.id, slug: row.categories.slug, name: row.categories.name_ar, nameEn: row.categories.name_en }
      : null,
    images: [...row.product_images]
      .sort((a, b) => a.sort - b.sort)
      .map((i) => ({ url: i.url, color: i.color })),
    variants: row.product_variants
      .filter((v) => v.active)
      .map((v) => ({
        id: v.id,
        size: v.size,
        color: v.color,
        colorHex: v.color_hex,
        price: Number(v.price),
        salePrice: withOffer(Number(v.price), v.sale_price === null ? null : Number(v.sale_price), op),
        stock: v.stock,
      })),
  };
}

export async function getRelatedProducts(categoryId: string | null, excludeId: string): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  let q = db.from("products").select(LIST_SELECT).eq("status", "published").neq("id", excludeId).limit(4);
  if (categoryId) q = q.eq("category_id", categoryId);
  const { data } = await q;
  return await cards((data ?? []) as unknown as ListRow[]);
}


export async function getAllProducts(): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db
    .from("products")
    .select(LIST_SELECT)
    .eq("status", "published")
    .order("created_at", { ascending: false });
  return await cards((data ?? []) as unknown as ListRow[]);
}

export async function searchProducts(term: string): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const safe = term.replace(/[%_,()]/g, " ").trim();
  if (!safe) return [];
  const { data } = await db
    .from("products")
    .select(LIST_SELECT)
    .eq("status", "published")
    .or(`name_ar.ilike.%${safe}%,name_en.ilike.%${safe}%,brand.ilike.%${safe}%`)
    .limit(40);
  return await cards((data ?? []) as unknown as ListRow[]);
}

export async function getProductsByIds(ids: string[]): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db || !ids.length) return [];
  const { data } = await db.from("products").select(LIST_SELECT).eq("status", "published").in("id", ids.slice(0, 100));
  return await cards((data ?? []) as unknown as ListRow[]);
}


/** "Complete your look": real products from other categories (falls back to anything else published). */
export async function getComplementaryProducts(categoryId: string | null, excludeId: string): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  let q = db.from("products").select(LIST_SELECT).eq("status", "published").neq("id", excludeId).limit(4);
  if (categoryId) q = q.neq("category_id", categoryId);
  const { data } = await q;
  return await cards((data ?? []) as unknown as ListRow[]);
}
