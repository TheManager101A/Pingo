"use client";

import { useState } from "react";
import { saveOffer } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "./action-form";

export type OfferRow = {
  id?: string; name?: string; percent?: number; scope?: string; category_id?: string | null;
  starts: string; ends: string; active?: boolean; productIds?: string[];
};

function ProductPicker({ products, initial }: { products: { id: string; name_ar: string }[]; initial: string[] }) {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string[]>(initial);
  const term = q.trim().toLowerCase();
  const hits = (term ? products.filter((p) => p.name_ar.toLowerCase().includes(term)) : products).slice(0, 40);
  const toggle = (id: string) => setPicked((x) => (x.includes(id) ? x.filter((i) => i !== id) : [...x, id]));
  const name = (id: string) => products.find((p) => p.id === id)?.name_ar ?? id;
  return (
    <div className="flex flex-col gap-3">
      {picked.map((id) => <input key={id} type="hidden" name="product_ids" value={id} />)}
      <Field label="ابحث عن المنتج لإضافته">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }} placeholder="اكتب اسم المنتج..." className={inputCls} />
      </Field>
      {picked.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="المنتجات المختارة">
          {picked.map((id) => (
            <button type="button" key={id} onClick={() => toggle(id)} className="flex items-center gap-2 rounded-full bg-brand px-3 py-1.5 text-sm font-bold text-white">{name(id)} <span aria-hidden="true">×</span><span className="sr-only">إزالة</span></button>
          ))}
        </div>
      )}
      <p className="text-sm text-muted">المختار: {picked.length} منتج{products.length > hits.length ? ` · النتائج المعروضة ${hits.length} من ${products.length}، اكتب أكثر لتضييق البحث` : ""}</p>
      <ul className="max-h-60 overflow-auto rounded-xl border-2 border-line">
        {hits.map((p) => (
          <li key={p.id}>
            <label className="flex cursor-pointer items-center gap-2 border-b border-line px-3 py-2 last:border-0 hover:bg-mist"><input type="checkbox" checked={picked.includes(p.id)} onChange={() => toggle(p.id)} /> {p.name_ar}</label>
          </li>
        ))}
        {!hits.length && <li className="px-3 py-4 text-center text-muted">ما في نتائج</li>}
      </ul>
    </div>
  );
}

export function OfferForm({ o, categories, products }: { o?: OfferRow; categories: { id: string; name_ar: string }[]; products: { id: string; name_ar: string }[] }) {
  const [scope, setScope] = useState(o?.scope ?? "all");
  return (
    <ActionForm action={saveOffer} label={o?.id ? "حفظ العرض" : "إنشاء العرض"}>
      {o?.id && <input type="hidden" name="id" value={o.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="اسم العرض"><input name="name" required maxLength={80} defaultValue={o?.name ?? ""} className={inputCls} /></Field>
        <Field label="نسبة الخصم %"><input name="percent" inputMode="decimal" dir="ltr" required placeholder="مثال: 20" defaultValue={o?.percent ? String(o.percent) : ""} className={inputCls} /></Field>
        <Field label="ينطبق على">
          <select name="scope" value={scope} onChange={(e) => setScope(e.target.value)} className={inputCls}>
            <option value="all">جميع المنتجات</option>
            <option value="category">قسم معيّن</option>
            <option value="products">منتجات مختارة</option>
          </select>
        </Field>
        {scope === "category" && (
          <Field label="القسم">
            <select name="category_id" defaultValue={o?.category_id ?? ""} className={inputCls}>
              <option value="">اختر القسم</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name_ar}</option>)}
            </select>
          </Field>
        )}
        <Field label="يبدأ في (اختياري)"><input name="starts_at" type="datetime-local" dir="ltr" defaultValue={o?.starts ?? ""} className={inputCls} /></Field>
        <Field label="ينتهي في (اختياري)"><input name="ends_at" type="datetime-local" dir="ltr" defaultValue={o?.ends ?? ""} className={inputCls} /></Field>
      </div>
      {scope === "products" && <ProductPicker products={products} initial={o?.productIds ?? []} />}
      <label className="flex items-center gap-2 font-bold"><input type="checkbox" name="active" defaultChecked={o?.active ?? true} /> العرض فعّال</label>
    </ActionForm>
  );
}
