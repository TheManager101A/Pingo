import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { customerSignOut } from "@/app/account/actions";
import { AuthPanel } from "@/components/store/account-forms";
import { PageTitle, StoreShell } from "@/components/store/shell";
import { getStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "حسابي | Pingo" };

const STATUS: Record<string, string> = { new: "جديد", confirmed: "مؤكد", preparing: "قيد التجهيز", out_for_delivery: "بالتوصيل", delivered: "تم التسليم", cancelled: "ملغي", returned: "مرتجع" };

async function Content() {
  const db = await createServerSupabase();
  const { data } = await db.auth.getUser();
  if (!data.user) {
    return <AuthPanel />;
  }
  const staff = await getStaff();
  if (staff) redirect(staff.mustChangePassword ? "/admin/change-password" : staff.role === "cashier" ? "/admin/pos" : "/admin");
  const { data: c } = await db.from("customers").select("id, full_name, phone, email").eq("auth_user_id", data.user.id).maybeSingle();
  const { data: orders } = c
    ? await db.from("orders").select("id, number, status, total, created_at").eq("customer_id", c.id).order("number", { ascending: false }).limit(20)
    : { data: [] };
  return (
    <div className="mx-auto flex max-w-xl flex-col gap-6"><div className="flex flex-col gap-3 rounded-[24px] bg-mist p-6 text-lg">
      <p>أهلاً <strong className="text-navy">{c?.full_name ?? data.user.email}</strong></p>
      <p dir="ltr" className="text-start text-muted">{data.user.email}</p>
      {c?.phone && <p dir="ltr" className="text-start">{c.phone}</p>}
      <Link href="/wishlist" className="font-bold text-brand underline">قائمة الأمنيات</Link>
      <form action={customerSignOut}><button className="rounded-full border-2 border-navy px-6 py-2 font-bold text-navy">تسجيل الخروج</button></form>
    </div>
    <section aria-labelledby="my-orders" className="flex flex-col gap-3">
      <h2 id="my-orders" className="font-display text-2xl font-extrabold text-navy">طلباتي</h2>
      {(orders ?? []).map((o) => (
        <div key={o.id} className="flex items-center justify-between rounded-2xl border border-line p-4">
          <span className="font-bold">#{o.number}</span>
          <span>{STATUS[o.status] ?? o.status}</span>
          <span>₪ {Number(o.total)}</span>
          <span className="text-muted">{new Date(o.created_at).toLocaleDateString("ar-EG-u-nu-latn")}</span>
        </div>
      ))}
      {!orders?.length && <p className="text-muted">ما عندك طلبات بعد.</p>}
    </section></div>
  );
}

export default function AccountPage() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", href: "/" }, { label: "حسابي" }]}>حسابي</PageTitle>
      <section className="mx-auto max-w-5xl px-4 py-10 md:px-8">
        <Suspense fallback={<div className="h-64" />}><Content /></Suspense>
      </section>
    </StoreShell>
  );
}
