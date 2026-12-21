import { Suspense } from "react";
import { markStockAlertNotified } from "@/app/admin/modules";
import { ActionForm } from "@/components/admin/action-form";
import { Card, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";
import { fmtDateTime } from "@/lib/tz";

type Row = {
  id: string; customer_name: string | null; phone: string; created_at: string; available_at: string | null;
  product_variants: { size: string | null; color: string | null; stock: number; products: { name_ar: string } | null } | null;
};

const wa = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.startsWith("0") ? `972${d.slice(1)}` : d;
};

async function Content() {
  await requireStaff(["owner", "accountant"]);
  const db = await createServerSupabase();
  const { data } = await db
    .from("stock_alerts")
    .select("id, customer_name, phone, created_at, available_at, product_variants(size, color, stock, products(name_ar))")
    .is("notified_at", null)
    .order("available_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(200);
  const rows = (data ?? []) as unknown as Row[];
  return (
    <Card title="طلبات «أبلغني لما يرجع»">
      <p className="mb-4 text-muted">لما يرجع مخزون الصنف تلقائياً بيصير الطلب «جاهز للإبلاغ». الإرسال يدوي بضغطة واحدة عبر واتساب، ما في إرسال تلقائي.</p>
      <div className="overflow-x-auto"><table className="w-full">
        <thead><tr><th className={th}>الصنف</th><th className={th}>الزبون</th><th className={th}>الهاتف</th><th className={th}>الحالة</th><th className={th}>إجراء</th></tr></thead>
        <tbody>
          {rows.map((r) => {
            const v = r.product_variants;
            const name = `${v?.products?.name_ar ?? ""} ${[v?.size, v?.color].filter(Boolean).join(" ")}`.trim();
            const ready = !!r.available_at && (v?.stock ?? 0) > 0;
            const text = encodeURIComponent(`مرحباً ${r.customer_name ?? ""}، ${name} رجع متوفر في Pingo. بتحب نثبتلك الطلب؟`);
            return (
              <tr key={r.id} className="border-t border-line">
                <td className={td}>{name}</td>
                <td className={td}>{r.customer_name ?? "-"}</td>
                <td className={td}><span dir="ltr">{r.phone}</span></td>
                <td className={td}>{ready ? <b className="text-green-700">متوفر الآن · {fmtDateTime(r.available_at)}</b> : <span className="text-muted">بانتظار التوفر</span>}</td>
                <td className={td}>
                  <div className="flex items-center gap-2">
                    {ready && <a className="btn btn-primary" target="_blank" rel="noopener noreferrer" href={`https://wa.me/${wa(r.phone)}?text=${text}`}>واتساب</a>}
                    <ActionForm action={markStockAlertNotified} label="تم الإبلاغ" className="flex"><input type="hidden" name="id" value={r.id} /></ActionForm>
                  </div>
                </td>
              </tr>
            );
          })}
          {!rows.length && <tr><td colSpan={5} className="py-6 text-center text-muted">ما في طلبات حالياً</td></tr>}
        </tbody>
      </table></div>
    </Card>
  );
}

export default function StockAlertsPage() {
  return <div className="flex flex-col gap-6"><h1 className="font-display text-4xl font-extrabold text-navy">تنبيهات التوفر</h1><Suspense fallback={<p>...</p>}><Content /></Suspense></div>;
}
