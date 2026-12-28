"use client";

import { useState } from "react";
import { saveOffer } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "./action-form";

export type OfferRow = {
  id?: string; name?: string; percent?: number; scope?: string; category_id?: string | null;
  starts: string; ends: string; active?: boolean; productIds?: string[];
};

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
      {scope === "products" && (
        <fieldset className="max-h-60 overflow-auto rounded-xl border-2 border-line p-3">
          <legend className="px-2 font-bold">اختر المنتجات</legend>
          {products.map((p) => (
            <label key={p.id} className="flex items-center gap-2 py-1.5"><input type="checkbox" name="product_ids" value={p.id} defaultChecked={o?.productIds?.includes(p.id)} /> {p.name_ar}</label>
          ))}
        </fieldset>
      )}
      <label className="flex items-center gap-2 font-bold"><input type="checkbox" name="active" defaultChecked={o?.active ?? true} /> العرض فعّال</label>
    </ActionForm>
  );
}
