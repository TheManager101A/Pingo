import Link from "next/link";
import { notFound } from "next/navigation";
import { updateVariant } from "@/app/admin/actions";
import { Card, td, th } from "@/components/admin/bits";
import { requireStaff } from "@/lib/auth";
import { createServerSupabase } from "@/lib/supabase/server";

const input = "w-24 rounded-lg border-2 border-line px-2 py-1.5 text-end";

export default async function ProductEditPage({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff(["owner", "accountant"]);
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const db = await createServerSupabase();
  const { data: p } = await db
    .from("products")
    .select("id, name_ar, slug, status, product_variants(id, size, color, price, sale_price, stock, barcode)")
    .eq("id", id)
    .maybeSingle();
  if (!p) notFound();
  const variants = [...p.product_variants].sort((a, b) => `${a.color}${a.size}`.localeCompare(`${b.color}${b.size}`));
  const canEdit = staff.role === "owner";
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/products" className="text-brand">← المنتجات</Link>
      <h1 className="font-display text-4xl font-extrabold text-navy">{p.name_ar}</h1>
      <Card title="الأصناف (المقاس واللون)" className="overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead><tr><th className={th}>الصنف</th><th className={th}>السعر</th><th className={th}>بعد الخصم</th><th className={th}>المخزون</th><th className={th}>الباركود</th><th className={th} /></tr></thead>
          <tbody>
            {variants.map((v) => (
              <tr key={v.id} className="border-t border-line">
                <td className={td}>{[v.size, v.color].filter(Boolean).join(" · ")}</td>
                <td colSpan={canEdit ? 5 : 1} className="p-0">
                  {canEdit ? (
                    <form action={updateVariant} className="flex items-center gap-3 px-3 py-2">
                      <input type="hidden" name="id" value={v.id} />
                      <input type="hidden" name="product_id" value={p.id} />
                      <input name="price" type="number" step="0.01" min="0" defaultValue={v.price} dir="ltr" className={input} aria-label="السعر" />
                      <input name="sale_price" type="number" step="0.01" min="0" defaultValue={v.sale_price ?? ""} dir="ltr" className={input} aria-label="بعد الخصم" />
                      <input name="stock" type="number" step="1" min="0" defaultValue={v.stock} dir="ltr" className={input} aria-label="المخزون" />
                      <input name="barcode" defaultValue={v.barcode ?? ""} dir="ltr" placeholder="امسح الباركود" className="w-44 rounded-lg border-2 border-line px-2 py-1.5" aria-label="الباركود" />
                      <button className="rounded-full bg-orange px-5 py-1.5 font-bold text-ink hover:bg-orange-deep">حفظ</button>
                    </form>
                  ) : (
                    <span className="px-3">{v.stock}</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      <p className="text-muted">لإضافة باركود لصنف: حط المؤشر بخانة الباركود وامسح الملصق بالجهاز، وبعدها احفظ.</p>
    </div>
  );
}
