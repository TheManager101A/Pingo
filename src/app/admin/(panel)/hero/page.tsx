import { Suspense } from "react";
import { deleteHero, saveHero } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card } from "@/components/admin/bits";
import { ImageInput } from "@/components/admin/image-input";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { isoToLocal } from "@/lib/tz";

type Row = {
  id: string; image_url: string; image_mobile_url: string | null;
  title_ar: string | null; title_en: string | null; subtitle_ar: string | null; subtitle_en: string | null;
  description_ar: string | null; description_en: string | null;
  cta1_text_ar: string | null; cta1_text_en: string | null; cta1_url: string | null;
  cta2_text_ar: string | null; cta2_text_en: string | null; cta2_url: string | null;
  active: boolean; starts_at: string | null; ends_at: string | null; sort: number;
};

function HeroForm({ h }: { h?: Row }) {
  const v = (x: string | null | undefined) => x ?? "";
  return (
    <ActionForm action={saveHero} label={h ? "حفظ التعديلات" : "إضافة الحملة"}>
      {h && <input type="hidden" name="id" value={h.id} />}
      <Field label="الصورة الرئيسية (للكمبيوتر، JPG/PNG/WEBP حتى 4MB). يفضل نسبة عرض 2:1"><ImageInput name="file" current={h?.image_url} required /></Field>
      <Field label="صورة الموبايل (اختياري، يفضل 4:5)"><ImageInput name="file_mobile" current={h?.image_mobile_url} /></Field>
      {h?.image_mobile_url && <label className="flex items-center gap-2"><input type="checkbox" name="remove_mobile" /> حذف صورة الموبايل</label>}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="العنوان الرئيسي (عربي)"><input name="title_ar" defaultValue={v(h?.title_ar)} maxLength={80} className={inputCls} /></Field>
        <Field label="Headline (English)"><input name="title_en" dir="ltr" defaultValue={v(h?.title_en)} maxLength={80} className={inputCls} /></Field>
        <Field label="العنوان الفرعي (عربي)"><input name="subtitle_ar" defaultValue={v(h?.subtitle_ar)} maxLength={80} className={inputCls} /></Field>
        <Field label="Subtitle (English)"><input name="subtitle_en" dir="ltr" defaultValue={v(h?.subtitle_en)} maxLength={80} className={inputCls} /></Field>
        <Field label="الوصف (عربي)"><textarea name="description_ar" rows={2} defaultValue={v(h?.description_ar)} maxLength={240} className={inputCls} /></Field>
        <Field label="Description (English)"><textarea name="description_en" dir="ltr" rows={2} defaultValue={v(h?.description_en)} maxLength={240} className={inputCls} /></Field>
        <Field label="نص الزر الأول (عربي)"><input name="cta1_text_ar" defaultValue={v(h?.cta1_text_ar)} maxLength={30} className={inputCls} /></Field>
        <Field label="Button 1 text (English)"><input name="cta1_text_en" dir="ltr" defaultValue={v(h?.cta1_text_en)} maxLength={30} className={inputCls} /></Field>
        <Field label="رابط الزر الأول"><input name="cta1_url" dir="ltr" placeholder="/c/formula-tshirts" defaultValue={v(h?.cta1_url)} className={inputCls} /></Field>
        <span />
        <Field label="نص الزر الثاني (عربي)"><input name="cta2_text_ar" defaultValue={v(h?.cta2_text_ar)} maxLength={30} className={inputCls} /></Field>
        <Field label="Button 2 text (English)"><input name="cta2_text_en" dir="ltr" defaultValue={v(h?.cta2_text_en)} maxLength={30} className={inputCls} /></Field>
        <Field label="رابط الزر الثاني"><input name="cta2_url" dir="ltr" placeholder="/shop" defaultValue={v(h?.cta2_url)} className={inputCls} /></Field>
        <span />
        <Field label="يبدأ في (اختياري)"><input name="starts_at" type="datetime-local" dir="ltr" defaultValue={isoToLocal(h?.starts_at ?? null)} className={inputCls} /></Field>
        <Field label="ينتهي في (اختياري)"><input name="ends_at" type="datetime-local" dir="ltr" defaultValue={isoToLocal(h?.ends_at ?? null)} className={inputCls} /></Field>
        <Field label="الترتيب"><input name="sort" type="number" dir="ltr" defaultValue={h?.sort ?? 0} className={inputCls} /></Field>
        <label className="flex items-center gap-2 self-end pb-3 font-bold"><input type="checkbox" name="active" defaultChecked={h?.active ?? true} /> الحملة فعّالة</label>
      </div>
    </ActionForm>
  );
}

async function Content() {
  await requireStaff(["owner"]);
  const db = await createServerSupabase();
  const { data } = await db.from("hero_campaigns").select("*").order("sort").order("created_at");
  const rows = (data ?? []) as Row[];
  const now = new Date().getTime();
  const state = (h: Row) =>
    !h.active ? "مخفية" : h.starts_at && new Date(h.starts_at).getTime() > now ? "مجدولة" : h.ends_at && new Date(h.ends_at).getTime() <= now ? "منتهية" : "ظاهرة الآن";
  return (
    <div className="flex flex-col gap-6">
      <p className="text-muted">الحملات الظاهرة بتتبدّل تلقائياً بأعلى الصفحة الرئيسية. إذا ما في حملة ظاهرة بيعرض المتجر التصميم الافتراضي. التعديل بيظهر خلال دقائق بدون أي نشر.</p>
      {rows.map((h) => (
        <Card key={h.id}>
          <details>
            <summary className="flex cursor-pointer items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={h.image_url} alt="" className="h-20 w-40 rounded-xl object-cover" />
              <div className="flex-1">
                <p className="font-bold">{h.title_ar || h.title_en || "حملة بصورة فقط"}</p>
                <p className="text-sm text-muted">{state(h)} · ترتيب {h.sort}</p>
              </div>
              <span className="underline">تعديل</span>
            </summary>
            <div className="mt-5 border-t border-line pt-5">
              <HeroForm h={h} />
              <form action={deleteHero} className="mt-3"><input type="hidden" name="id" value={h.id} /><button className="text-red-700 underline">حذف الحملة نهائياً</button></form>
            </div>
          </details>
        </Card>
      ))}
      <Card title="حملة جديدة"><HeroForm /></Card>
    </div>
  );
}

export default function HeroAdminPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">حملات الصفحة الرئيسية</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
