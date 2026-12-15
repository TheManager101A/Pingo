import type { Metadata } from "next";
import { Suspense } from "react";
import { customerSignOut } from "@/app/account/actions";
import { SignInForm, SignUpForm } from "@/components/store/account-forms";
import { PageTitle, StoreShell } from "@/components/store/shell";
import { createServerSupabase } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "حسابي | Pingo" };

async function Content() {
  const db = await createServerSupabase();
  const { data } = await db.auth.getUser();
  if (!data.user) {
    return (
      <div className="grid gap-10 md:grid-cols-2">
        <SignInForm />
        <SignUpForm />
      </div>
    );
  }
  const { data: c } = await db.from("customers").select("full_name, phone, email").eq("auth_user_id", data.user.id).maybeSingle();
  return (
    <div className="mx-auto flex max-w-md flex-col gap-3 rounded-[24px] bg-mist p-6 text-lg">
      <p>أهلاً <strong className="text-navy">{c?.full_name ?? data.user.email}</strong></p>
      <p dir="ltr" className="text-start text-muted">{data.user.email}</p>
      {c?.phone && <p dir="ltr" className="text-start">{c.phone}</p>}
      <p className="text-muted">قائمة الطلبات وقائمة الأمنيات جاية قريباً. تقدر تتبع طلبك من صفحة تتبّع الطلب.</p>
      <form action={customerSignOut}><button className="rounded-full border-2 border-navy px-6 py-2 font-bold text-navy">تسجيل الخروج</button></form>
    </div>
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
