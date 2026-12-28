import { Suspense } from "react";
import { saveSettings } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card } from "@/components/admin/bits";
import { SettingsTabs } from "@/components/admin/settings-tabs";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  await requireStaff(["owner"]);
  const db = await createServerSupabase();
  const { data } = await db.from("settings").select("key, value");
  const s = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
  const txt = (k: string) => (typeof s[k] === "string" ? (s[k] as string) : s[k] == null ? "" : String(s[k]));
  return (
    <Card className="max-w-3xl">
      <ActionForm action={saveSettings} label="حفظ الإعدادات">
        <h2 className="font-display text-2xl font-extrabold text-navy">التواصل والسوشال ميديا</h2>
        <Field label="رابط فيسبوك"><input name="facebook" dir="ltr" placeholder="https://www.facebook.com/..." defaultValue={txt("facebook")} className={inputCls} /></Field>
        <Field label="رابط إنستغرام"><input name="instagram" dir="ltr" placeholder="https://www.instagram.com/..." defaultValue={txt("instagram")} className={inputCls} /></Field>
        <Field label="رابط تيك توك"><input name="tiktok" dir="ltr" placeholder="https://www.tiktok.com/@..." defaultValue={txt("tiktok")} className={inputCls} /></Field>
        <Field label="واتساب: رابط (https://wa.me/...) أو رقم مع رمز الدولة"><input name="whatsapp" dir="ltr" placeholder="https://wa.me/9705XXXXXXXX" defaultValue={txt("whatsapp")} className={inputCls} /></Field>
        <Field label="هاتف المتجر"><input name="store_phone" dir="ltr" defaultValue={txt("store_phone")} className={inputCls} /></Field>
        <p className="text-sm text-muted">الأيقونة اللي بتتركها فاضية ما بتظهر في المتجر.</p>
        <h2 className="mt-4 font-display text-2xl font-extrabold text-navy">السياسات</h2>
        <Field label="سياسة الخصوصية"><textarea name="privacy_policy" rows={8} defaultValue={txt("privacy_policy")} className={inputCls} /></Field>
        <Field label="سياسة الإرجاع والاستبدال"><textarea name="refund_policy" rows={8} defaultValue={txt("refund_policy")} className={inputCls} /></Field>
      </ActionForm>
    </Card>
  );
}
export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl font-extrabold text-navy">إعدادات المتجر</h1>
      <SettingsTabs current="/admin/settings" />
      <Suspense fallback={<p>...</p>}><Content /></Suspense>
    </div>
  );
}
