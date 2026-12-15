import { Suspense } from "react";
import { addShift, deleteShift } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  await requireStaff(["owner", "accountant"]);
  const db = await createServerSupabase();
  const today = new Date().toISOString().slice(0, 10);
  const [{ data: emps }, { data: shifts }] = await Promise.all([
    db.from("employees").select("id, full_name").eq("active", true).order("full_name"),
    db.from("shifts").select("id, work_date, start_time, end_time, employees(full_name)").gte("work_date", today).order("work_date").order("start_time").limit(200),
  ]);
  type S = { id: string; work_date: string; start_time: string; end_time: string; employees: { full_name: string } | null };
  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
      <Card title="الشيفتات القادمة" className="overflow-x-auto">
        <table className="w-full"><thead><tr><th className={th}>التاريخ</th><th className={th}>الموظف</th><th className={th}>من</th><th className={th}>إلى</th><th className={th} /></tr></thead>
          <tbody>
            {((shifts ?? []) as unknown as S[]).map((s) => (
              <tr key={s.id} className="border-t border-line"><td className={td}>{s.work_date}</td><td className={td}>{s.employees?.full_name}</td><td className={td} dir="ltr">{s.start_time.slice(0, 5)}</td><td className={td} dir="ltr">{s.end_time.slice(0, 5)}</td>
                <td className={td}><form action={deleteShift}><input type="hidden" name="id" value={s.id} /><button className="text-red-700 underline">حذف</button></form></td></tr>
            ))}
            {!shifts?.length && <tr><td colSpan={5} className="p-6 text-center text-muted">ما في شيفتات قادمة</td></tr>}
          </tbody></table>
      </Card>
      <Card title="شيفت جديد">
        <ActionForm action={addShift} label="إضافة">
          <Field label="الموظف"><select name="employee" required className={inputCls}><option value="">اختر</option>{(emps ?? []).map((e) => <option key={e.id} value={e.id}>{e.full_name}</option>)}</select></Field>
          <Field label="التاريخ"><input name="date" type="date" required defaultValue={today} dir="ltr" className={inputCls} /></Field>
          <Field label="من"><input name="start" type="time" required defaultValue="09:00" dir="ltr" className={inputCls} /></Field>
          <Field label="إلى"><input name="end" type="time" required defaultValue="17:00" dir="ltr" className={inputCls} /></Field>
        </ActionForm>
      </Card>
    </div>
  );
}
export default function ShiftsPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">الشيفتات</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
