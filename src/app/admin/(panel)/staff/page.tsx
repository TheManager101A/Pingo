import { Card, td, th } from "@/components/admin/bits";
import { ROLE_LABEL, requireStaff, type Role } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function StaffPage() {
  await requireStaff(["owner"]);
  const db = await createServerSupabase();
  const { data } = await db.from("staff").select("id, email, full_name, role, active, must_change_password").order("created_at");
  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-4xl font-extrabold text-navy">الموظفون</h1>
      <Card className="overflow-x-auto">
        <table className="w-full min-w-[560px]">
          <thead><tr><th className={th}>الاسم</th><th className={th}>الإيميل</th><th className={th}>الدور</th><th className={th}>كلمة السر</th></tr></thead>
          <tbody>
            {(data ?? []).map((s) => (
              <tr key={s.id} className="border-t border-line">
                <td className={td}>{s.full_name}</td>
                <td className={td} dir="ltr">{s.email}</td>
                <td className={td}>{ROLE_LABEL[s.role as Role]}</td>
                <td className={td}>{s.must_change_password ? "مؤقتة، لازم تتغيّر" : "تم تغييرها"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <p className="text-muted">إضافة موظفين وتغيير الإيميلات من اللوحة جاي في مرحلة لاحقة. الإيميلات الحالية افتراضية.</p>
    </div>
  );
}
