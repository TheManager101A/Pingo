"use client";

import { useMemo, useState } from "react";
import { T, useT } from "@/lib/i18n";
import { ProductCard } from "./product";
import { Reveal } from "./reveal";
import type { StoreProduct } from "@/lib/catalog";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

type Sort = "new" | "low" | "high";

/** Product grid with real filters built from the products' own variants (size, colour, price, availability, season-brand). */
export function ProductGrid({ products }: { products: StoreProduct[] }) {
  const t = useT();
  const [size, setSize] = useState<string | null>(null);
  const [color, setColor] = useState<string | null>(null);
  const [brand, setBrand] = useState<string | null>(null);
  const [inStock, setInStock] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [sort, setSort] = useState<Sort>("new");

  const facets = useMemo(() => {
    const sizes = new Set<string>();
    const colors = new Map<string, string | null>();
    const brands = new Set<string>();
    let hi = 0;
    for (const p of products) {
      if (p.brand) brands.add(p.brand);
      if (p.price) hi = Math.max(hi, p.price);
      for (const v of p.variants) {
        if (v.size) sizes.add(v.size);
        if (v.color && !colors.has(v.color)) colors.set(v.color, v.colorHex);
      }
    }
    return {
      sizes: [...sizes].sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b)),
      colors: [...colors.entries()],
      brands: [...brands],
      hi: Math.ceil(hi),
    };
  }, [products]);

  const shown = useMemo(() => {
    const list = products.filter((p) => {
      if (brand && p.brand !== brand) return false;
      if (maxPrice !== null && (p.price ?? 0) > maxPrice) return false;
      const vs = p.variants.filter((v) => (!size || v.size === size) && (!color || v.color === color) && (!inStock || v.stock > 0));
      if ((size || color || inStock) && vs.length === 0) return false;
      return true;
    });
    if (sort === "low") list.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    else if (sort === "high") list.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    else list.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
    return list;
  }, [products, size, color, brand, inStock, maxPrice, sort]);

  if (!products.length) {
    return (
      <div className="rounded-[20px] bg-mist p-12 text-center text-lg font-bold text-navy">
        <T ar="ما في منتجات بهذا القسم حالياً. تابعنا قريباً." en="No products in this section yet. Check back soon." />
      </div>
    );
  }

  const chip = (on: boolean) => `rounded-full border-2 px-3.5 py-1.5 text-sm font-bold transition ${on ? "border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-brand"}`;
  const active = !!(size || color || brand || inStock || maxPrice !== null);
  const filterable = facets.sizes.length > 0 || facets.colors.length > 0 || facets.brands.length > 0 || facets.hi > 0;

  return (
    <>
      {filterable && (
        <div className="mb-8 flex flex-col gap-4 rounded-[20px] border border-line bg-white/90 p-4 shadow-sm backdrop-blur md:p-5">
          <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
            {facets.sizes.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-navy">{t("المقاس", "Size")}</span>
                {facets.sizes.map((s) => <button key={s} aria-pressed={size === s} onClick={() => setSize(size === s ? null : s)} className={chip(size === s)}>{s}</button>)}
              </div>
            )}
            {facets.colors.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-navy">{t("اللون", "Colour")}</span>
                {facets.colors.map(([name, hex]) => (
                  <button key={name} aria-label={name} aria-pressed={color === name} onClick={() => setColor(color === name ? null : name)} className={`h-8 w-8 rounded-full border-2 border-white shadow ring-2 ${color === name ? "ring-navy" : "ring-line"}`} style={{ background: hex ?? "#ccc" }} />
                ))}
              </div>
            )}
            {facets.brands.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-navy">{t("الماركة / الفريق", "Brand / team")}</span>
                {facets.brands.map((b) => <button key={b} aria-pressed={brand === b} onClick={() => setBrand(brand === b ? null : b)} className={chip(brand === b)}>{b}</button>)}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
            {facets.hi > 0 && (
              <label className="flex items-center gap-3 font-bold text-navy">
                {t("السعر حتى", "Price up to")}
                <input type="range" min={0} max={facets.hi} step={5} value={maxPrice ?? facets.hi} onChange={(e) => setMaxPrice(Number(e.target.value) >= facets.hi ? null : Number(e.target.value))} className="w-40 accent-[#2A7AAB]" />
                <span dir="ltr" className="w-20 text-brand">₪ {maxPrice ?? facets.hi}</span>
              </label>
            )}
            <label className="flex items-center gap-2 font-bold text-navy">
              <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="h-5 w-5 accent-[#2A7AAB]" />
              {t("المتوفر فقط", "In stock only")}
            </label>
            <label className="flex items-center gap-2 font-bold text-navy">
              {t("ترتيب", "Sort")}
              <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-full border-2 border-line bg-white px-3 py-1.5 font-semibold">
                <option value="new">{t("الأحدث", "Newest")}</option>
                <option value="low">{t("الأرخص أولاً", "Price: low to high")}</option>
                <option value="high">{t("الأغلى أولاً", "Price: high to low")}</option>
              </select>
            </label>
            {active && (
              <button onClick={() => { setSize(null); setColor(null); setBrand(null); setInStock(false); setMaxPrice(null); }} className="font-bold text-brand underline underline-offset-4">
                {t("مسح الفلاتر", "Clear filters")}
              </button>
            )}
            <span className="ms-auto text-muted">{t(`${shown.length} منتج`, `${shown.length} products`)}</span>
          </div>
        </div>
      )}
      {shown.length === 0 ? (
        <div className="rounded-[20px] bg-mist p-12 text-center text-lg font-bold text-navy">
          <T ar="ما في منتجات بهالفلاتر. جرّب تغيّر الاختيار." en="No products match these filters. Try changing them." />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4 2xl:grid-cols-5">
          {shown.map((p, i) => (
            <Reveal key={p.id} delay={(i % 5) * 70}><ProductCard product={p} /></Reveal>
          ))}
        </div>
      )}
    </>
  );
}
