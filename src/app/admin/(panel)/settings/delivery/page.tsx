import { Suspense } from "react";
import { saveDelivery } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card } from "@/components/admin/bits";
import { SettingsTabs } from "@/components/admin/settings-tabs";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  await requireStaff(["owner"]);
  const db = await createServerSupabase();
  const [{ data: zones }, { data: st }] = await Promise.all([
    db.from("delivery_zones").select("key, name_ar, fee, active").order("sort"),
    db.from("settings").select("value").eq("key", "free_delivery_over").maybeSingle(),
  ]);
  const free = Number(st?.value) || 0;
  return (
    <Card className="max-w-3xl">
      <ActionForm action={saveDelivery} label="حفظ رسوم التوصيل">
        <p className="text-muted">الزبون بيختار المنطقة عند الدفع، ورسم التوصيل بيتحسب تلقائياً. اترك الرسم فاضي أو 0 للتوصيل المجاني. المنطقة غير المفعّلة ما بتظهر للزبون.</p>
        {(zones ?? []).map((z) => (
          <div key={z.key} className="grid items-end gap-3 rounded-2xl bg-mist p-4 sm:grid-cols-[1fr_12rem_auto]">
            <strong className="text-lg text-navy">{z.name_ar}</strong>
            <Field label="الرسم (₪)"><input name={`fee_${z.key}`} inputMode="decimal" dir="ltr" placeholder="0" defaultValue={Number(z.fee) > 0 ? String(Number(z.fee)) : ""} className={inputCls} /></Field>
            <label className="flex items-center gap-2 pb-3 font-bold"><input type="checkbox" name={`active_${z.key}`} defaultChecked={z.active} /> مفعّلة</label>
          </div>
        ))}
        <Field label="توصيل مجاني للطلبات من (₪) فما فوق، اتركه فاضي لتعطيله"><input name="free_delivery_over" inputMode="decimal" dir="ltr" placeholder="مثال: 300" defaultValue={free > 0 ? String(free) : ""} className={inputCls} /></Field>
      </ActionForm>
    </Card>
  );
}
export default function DeliveryPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl font-extrabold text-navy">رسوم التوصيل</h1>
      <SettingsTabs current="/admin/settings/delivery" />
      <Suspense fallback={<p>...</p>}><Content /></Suspense>
    </div>
  );
}
