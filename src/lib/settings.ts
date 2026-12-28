import { cacheLife } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";

export type Offers = { freeOver: number; qtyMin: number; qtyPercent: number };
export type Social = { facebook: string; instagram: string; tiktok: string };
export type Zone = { key: string; name: string; nameEn: string | null; fee: number };
export type StoreSettings = { offers: Offers; deliveryFee: number; whatsapp: string; phone: string; privacy: string; refund: string; social: Social };

/** Accepts a full link or just a number; returns a safe https URL or "". */
export function whatsappUrl(raw: string): string {
  const v = raw.trim();
  if (/^https:\/\//i.test(v)) return v;
  const d = v.replace(/\D/g, "");
  return d ? `https://wa.me/${d}` : "";
}
export function safeLink(raw: string): string {
  const v = raw.trim();
  return /^https:\/\//i.test(v) ? v : "";
}
export type Banner = { id: string; placement: "hero" | "promo"; title: string | null; image: string; href: string | null };

const text = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));

export async function getStoreSettings(): Promise<StoreSettings> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  const empty = { offers: { freeOver: 0, qtyMin: 0, qtyPercent: 0 }, deliveryFee: 0, whatsapp: "", phone: "", privacy: "", refund: "", social: { facebook: "", instagram: "", tiktok: "" } };
  if (!db) return empty;
  const { data } = await db.from("settings").select("key, value");
  const s = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  const ends = text(s.offer_ends);
  const expired = !!ends && new Date(ends).getTime() < new Date().getTime();
  return {
    offers: {
      freeOver: Number(s.free_delivery_over) || 0,
      qtyMin: expired ? 0 : Number(s.qty_discount_min) || 0,
      qtyPercent: expired ? 0 : Number(s.qty_discount_percent) || 0,
    },
    deliveryFee: Number(s.delivery_fee) || 0,
    whatsapp: whatsappUrl(text(s.whatsapp)),
    social: { facebook: safeLink(text(s.facebook)), instagram: safeLink(text(s.instagram)), tiktok: safeLink(text(s.tiktok)) },
    phone: text(s.store_phone),
    privacy: text(s.privacy_policy),
    refund: text(s.refund_policy),
  };
}

export async function getBanners(): Promise<Banner[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("banners").select("id, placement, title_ar, image_url, link_url").eq("active", true).order("sort");
  return (data ?? []).map((b) => ({ id: b.id, placement: b.placement, title: b.title_ar, image: b.image_url, href: b.link_url }));
}

export async function getDeliveryZones(): Promise<Zone[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("delivery_zones").select("key, name_ar, name_en, fee").eq("active", true).order("sort");
  return (data ?? []).map((z) => ({ key: z.key, name: z.name_ar, nameEn: z.name_en, fee: Number(z.fee) }));
}

export type LiveOffer = { percent: number; scope: "all" | "category" | "products"; categoryId: string | null; productIds: string[] };

/** Offers that are active right now (the database policy already filters by date window). */
export async function getLiveOffers(): Promise<LiveOffer[]> {
  "use cache";
  cacheLife("minutes");
  const db = createPublicClient();
  if (!db) return [];
  const now = new Date().toISOString();
  const { data } = await db
    .from("offers")
    .select("id, percent, scope, category_id, starts_at, ends_at, offer_products(product_id)")
    .eq("active", true);
  return (data ?? [])
    .filter((o) => (!o.starts_at || o.starts_at <= now) && (!o.ends_at || o.ends_at > now))
    .map((o) => ({
      percent: Number(o.percent),
      scope: o.scope as LiveOffer["scope"],
      categoryId: o.category_id,
      productIds: ((o as unknown as { offer_products: { product_id: string }[] }).offer_products ?? []).map((x) => x.product_id),
    }));
}
