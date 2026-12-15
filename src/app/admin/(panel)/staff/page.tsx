import { Suspense } from "react";
import { changeStaffEmail, createStaff, resetStaffPassword, toggleStaff } from "@/app/admin/modules";
import { ActionForm, Field, inputCls } from "@/components/admin/action-form";
import { Card, td, th } from "@/components/admin/bits";
import { ROLE_LABEL, requireStaff, type Role } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  const me = await requireStaff(["owner"]);
  const db = await createServerSupabase();
  const { data } = await db.from("staff").select("id, email, full_name, role, active, must_change_password").order("created_at");
  return (
    <div className="flex flex-col gap-6">
      <Card title="حسابات الدخول للوحة" className="overflow-x-auto">
        <table className="w-full min-w-[560px]">
          <thead><tr><th className={th}>الاسم</th><th className={th}>الإيميل</th><th className={th}>الدور</th><th className={th}>كلمة السر</th><th className={th} /></tr></thead>
          <tbody>
            {(data ?? []).map((s) => (
              <tr key={s.id} className={`border-t border-line ${s.active ? "" : "opacity-50"}`}>
                <td className={td}>{s.full_name}</td><td className={td} dir="ltr">{s.email}</td><td className={td}>{ROLE_LABEL[s.role as Role]}</td>
                <td className={td}>{s.must_change_password ? "مؤقتة" : "تم تغييرها"}</td>
                <td className={td}>{s.id !== me.id && <form action={toggleStaff}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="active" value={String(!s.active)} /><button className="underline">{s.active ? "إيقاف" : "تفعيل"}</button></form>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="حساب جديد">
          <ActionForm action={createStaff} label="إنشاء">
            <Field label="الاسم"><input name="name" required className={inputCls} /></Field>
            <Field label="الإيميل"><input name="email" type="email" required dir="ltr" className={inputCls} /></Field>
            <Field label="الدور"><select name="role" className={inputCls}><option value="cashier">كاشير</option><option value="accountant">محاسب</option><option value="owner">مالك</option></select></Field>
            <Field label="كلمة سر مؤقتة (8+)"><input name="password" type="text" minLength={8} required dir="ltr" className={inputCls} /></Field>
          </ActionForm>
        </Card>
        <Card title="تغيير الإيميل">
          <ActionForm action={changeStaffEmail} label="تغيير">
            <Field label="الحساب"><select name="id" className={inputCls}>{(data ?? []).map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}</select></Field>
            <Field label="الإيميل الجديد"><input name="email" type="email" required dir="ltr" className={inputCls} /></Field>
          </ActionForm>
        </Card>
        <Card title="تعيين كلمة سر مؤقتة">
          <ActionForm action={resetStaffPassword} label="تعيين">
            <Field label="الحساب"><select name="id" className={inputCls}>{(data ?? []).map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}</select></Field>
            <Field label="كلمة السر المؤقتة (8+)"><input name="password" type="text" minLength={8} required dir="ltr" className={inputCls} /></Field>
          </ActionForm>
          <p className="mt-3 text-sm text-muted">بيطلب منه تغييرها عند أول دخول.</p>
        </Card>
      </div>
    </div>
  );
}
export default function StaffPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">حسابات الدخول</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
