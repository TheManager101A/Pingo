import Link from "next/link";
import { Suspense } from "react";
import { PurchaseForm } from "@/components/admin/purchase-form";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

async function Content() {
  await requireStaff(["owner", "accountant"]);
  const db = await createServerSupabase();
  const { data } = await db.from("suppliers").select("id, name").eq("active", true).order("name");
  return <PurchaseForm suppliers={data ?? []} />;
}
export default function NewPurchasePage() {
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/purchases" className="text-brand">← المشتريات</Link>
      <h1 className="font-display text-4xl font-extrabold text-navy">استلام بضاعة</h1>
      <Suspense fallback={<p>...</p>}><Content /></Suspense>
    </div>
  );
}
