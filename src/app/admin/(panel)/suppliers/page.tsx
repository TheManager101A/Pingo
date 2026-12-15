import { Suspense } from "react";
import { addSupplier } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  await requireStaff(["owner", "accountant"]);
  const db = await createServerSupabase();
  const { data } = await db.from("suppliers").select("id, name, phone, notes").eq("active", true).order("name");
  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card title="قائمة الموردين" className="overflow-x-auto">
        <table className="w-full"><thead><tr><th className={th}>الاسم</th><th className={th}>الهاتف</th><th className={th}>ملاحظات</th></tr></thead>
          <tbody>
            {(data ?? []).map((s) => <tr key={s.id} className="border-t border-line"><td className={td}>{s.name}</td><td className={td} dir="ltr">{s.phone}</td><td className={td}>{s.notes}</td></tr>)}
            {!data?.length && <tr><td colSpan={3} className="p-6 text-center text-muted">ما في موردين بعد</td></tr>}
          </tbody></table>
      </Card>
      <Card title="مورد جديد">
        <ActionForm action={addSupplier} label="إضافة">
          <Field label="الاسم"><input name="name" required className={inputCls} /></Field>
          <Field label="الهاتف"><input name="phone" dir="ltr" className={inputCls} /></Field>
          <Field label="ملاحظات"><input name="notes" className={inputCls} /></Field>
        </ActionForm>
      </Card>
    </div>
  );
}
export default function SuppliersPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">الموردون</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
