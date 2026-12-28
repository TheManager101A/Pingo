import Link from "next/link";
import { Suspense } from "react";
import { deleteOffer, saveQtyDiscount } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card } from "@/components/admin/bits";
import { OfferForm } from "@/components/admin/offer-form";
import { SettingsTabs } from "@/components/admin/settings-tabs";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { isoToLocal } from "@/lib/tz";

type Row = {
  id: string; name: string; percent: number; scope: string; category_id: string | null; active: boolean;
  starts_at: string | null; ends_at: string | null; offer_products: { product_id: string }[];
};

async function Content() {
  await requireStaff(["owner"]);
  const db = await createServerSupabase();
  const [{ data }, { data: cats }, { data: prods }, { data: st }] = await Promise.all([
    db.from("offers").select("id, name, percent, scope, category_id, active, starts_at, ends_at, offer_products(product_id)").order("created_at", { ascending: false }),
    db.from("categories").select("id, name_ar").order("sort"),
    db.from("products").select("id, name_ar").eq("status", "published").order("name_ar").limit(5000),
    db.from("settings").select("key, value").in("key", ["qty_discount_min", "qty_discount_percent", "offer_ends"]),
  ]);
  const rows = (data ?? []) as unknown as Row[];
  const categories = cats ?? [], products = prods ?? [];
  const s = Object.fromEntries((st ?? []).map((r) => [r.key, r.value]));
  const nz = (v: unknown) => (Number(v) > 0 ? String(Number(v)) : "");
  const now = new Date().getTime();
  const state = (o: Row) =>
    !o.active ? "متوقف" : o.starts_at && new Date(o.starts_at).getTime() > now ? "مجدول" : o.ends_at && new Date(o.ends_at).getTime() <= now ? "منتهي" : "شغّال الآن";
  const scopeLabel = (o: Row) =>
    o.scope === "all" ? "جميع المنتجات" : o.scope === "category" ? `قسم: ${categories.find((c) => c.id === o.category_id)?.name_ar ?? ""}` : `${o.offer_products.length} منتج مختار`;
  return (
    <div className="flex flex-col gap-6">
      <p className="max-w-3xl text-muted">لما تفعّل عرض، بيظهر على المنتج سعره الأصلي مشطوب وجنبه سعر العرض بعد الخصم، ونفس السعر بيتطبق عند الطلب. إذا تعارض عرض مع سعر تخفيض موجود على المنتج، بيتطبق السعر الأقل.</p>
      {rows.map((o) => (
        <Card key={o.id}>
          <details>
            <summary className="flex cursor-pointer flex-wrap items-center gap-4">
              <span className="rounded-full bg-orange px-4 py-1 text-lg font-extrabold text-ink">{o.percent}%</span>
              <div className="flex-1">
                <p className="font-bold">{o.name}</p>
                <p className="text-sm text-muted">{state(o)} · {scopeLabel(o)}</p>
              </div>
              <span className="underline">تعديل</span>
            </summary>
            <div className="mt-5 border-t border-line pt-5">
              <OfferForm categories={categories} products={products} o={{ id: o.id, name: o.name, percent: Number(o.percent), scope: o.scope, category_id: o.category_id, starts: isoToLocal(o.starts_at), ends: isoToLocal(o.ends_at), active: o.active, productIds: o.offer_products.map((x) => x.product_id) }} />
              <form action={deleteOffer} className="mt-3"><input type="hidden" name="id" value={o.id} /><button className="text-red-700 underline">حذف العرض</button></form>
            </div>
          </details>
        </Card>
      ))}
      <Card title="عرض جديد">
        <OfferForm categories={categories} products={products} o={{ starts: "", ends: "" }} />
      </Card>
      <Card title="هل بدك بانر للعرض؟">
        <p className="mb-3 text-muted">إذا بدك تنشر العرض كبانر بالصفحة الرئيسية، ارفع صورة العرض من «حملات الصفحة الرئيسية» وخلي رابط الزر يودّي للمتجر أو للقسم.</p>
        <Link href="/admin/hero" className="btn btn-primary">رفع صورة بانر العرض</Link>
      </Card>
      <Card title="خصم الكمية (على السلة كاملة)">
        <ActionForm action={saveQtyDiscount} label="حفظ خصم الكمية">
          <p className="text-muted">مثال: اشترِ 3 قطع أو أكثر واحصل على خصم 10% على الطلب. اترك الحقول فاضية لتعطيله.</p>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="أقل عدد قطع"><input name="qty_discount_min" inputMode="numeric" dir="ltr" placeholder="3" defaultValue={nz(s.qty_discount_min)} className={inputCls} /></Field>
            <Field label="نسبة الخصم %"><input name="qty_discount_percent" inputMode="decimal" dir="ltr" placeholder="10" defaultValue={nz(s.qty_discount_percent)} className={inputCls} /></Field>
            <Field label="ينتهي في (اختياري)"><input name="offer_ends" type="datetime-local" dir="ltr" defaultValue={isoToLocal(typeof s.offer_ends === "string" && s.offer_ends ? s.offer_ends : null)} className={inputCls} /></Field>
          </div>
        </ActionForm>
      </Card>
    </div>
  );
}
export default function OffersPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl font-extrabold text-navy">العروضات والخصومات</h1>
      <SettingsTabs current="/admin/offers" />
      <Suspense fallback={<p>...</p>}><Content /></Suspense>
    </div>
  );
}
