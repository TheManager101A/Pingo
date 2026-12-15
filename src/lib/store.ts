import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export type Category = { id: string; slug: string; name: string };

export type StoreProduct = {
  id: string;
  slug: string;
  name: string;
  price: number | null;
  salePrice: number | null;
  isNew: boolean;
  image: string | null;
};

/** Menu and category tiles carried over from the current store (pingoo.ps). */
export const MENU: { label: string; href: string }[] = [
  { label: "آخر المنتجات", href: "/shop" },
  { label: "تيشيرتات قطن", href: "/c/cotton-tshirts" },
  { label: "Trendy", href: "/c/trendy" },
  { label: "تيشيرتات 2026/27", href: "/c/tshirts-2026-27" },
  { label: "تيشيرتات فورميلا", href: "/c/formula-tshirts" },
  { label: "قمصان نسخة اللاعبين", href: "/c/player-version" },
  { label: "أطقم التدريبات", href: "/c/training-kits" },
];

export const CATEGORY_TILES: { label: string; href: string }[] = [
  MENU[1],
  MENU[2],
  MENU[4],
  MENU[5],
  MENU[6],
];

type Row = {
  id: string;
  slug: string;
  name_ar: string;
  is_new: boolean;
  product_variants: { price: number; sale_price: number | null; active: boolean }[];
  product_images: { url: string; sort: number }[];
};

/** Latest published products. Returns [] when the database is empty or unreachable. */
export async function getLatestProducts(limit = 4): Promise<StoreProduct[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const { data, error } = await db
    .from("products")
    .select(
      "id, slug, name_ar, is_new, product_variants(price, sale_price, active), product_images(url, sort)",
    )
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !data) return [];
  return (data as unknown as Row[]).map((p) => {
    const variants = p.product_variants.filter((v) => v.active);
    const prices = variants.map((v) => Number(v.sale_price ?? v.price));
    const original = variants.map((v) => Number(v.price));
    const price = prices.length ? Math.min(...prices) : null;
    const base = original.length ? Math.min(...original) : null;
    const images = [...p.product_images].sort((a, b) => a.sort - b.sort);
    return {
      id: p.id,
      slug: p.slug,
      name: p.name_ar,
      price,
      salePrice: price !== null && base !== null && price < base ? base : null,
      isNew: p.is_new,
      image: images[0]?.url ?? null,
    };
  });
}

export function formatPrice(value: number | null) {
  if (value === null) return "—";
  return `₪ ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(value)}`;
}
