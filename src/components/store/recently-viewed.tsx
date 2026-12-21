"use client";

import { useEffect, useState } from "react";
import { T } from "@/lib/i18n";
import type { StoreProduct } from "@/lib/catalog";
import { ProductRow } from "./product";

const KEY = "pingo-recent-v1";
const read = (): string[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; }
};

export function RecordView({ id }: { id: string }) {
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify([id, ...read().filter((x) => x !== id)].slice(0, 12))); } catch {}
  }, [id]);
  return null;
}

export function RecentlyViewed({ excludeId }: { excludeId?: string }) {
  const [items, setItems] = useState<StoreProduct[]>([]);
  useEffect(() => {
    const ids = read().filter((x) => x !== excludeId).slice(0, 8);
    if (!ids.length) return;
    fetch(`/api/products?ids=${ids.join(",")}`).then((r) => (r.ok ? r.json() : [])).then((d) => Array.isArray(d) && setItems(d)).catch(() => {});
  }, [excludeId]);
  if (!items.length) return null;
  return <ProductRow title={<T ar="شاهدتها مؤخراً" en="Recently viewed" />} href="/shop" products={items} />;
}
