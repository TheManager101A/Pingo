import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getWishlistIds } from "@/app/wishlist/actions";
import { ProductCard } from "@/components/store/product";
import { PageTitle, StoreShell } from "@/components/store/shell";
import { getProductsByIds } from "@/lib/store";

export const metadata: Metadata = { title: "قائمة الأمنيات | Pingo" };

async function Content() {
  const { signedIn, ids } = await getWishlistIds();
  if (!signedIn) return <p className="text-lg">سجّل دخولك عشان تحفظ منتجاتك المفضلة. <Link href="/account" className="font-bold text-brand underline">تسجيل الدخول</Link></p>;
  const products = await getProductsByIds(ids);
  if (!products.length) return <p className="text-lg text-muted">قائمتك فاضية. اضغط على القلب بجنب أي منتج لإضافته.</p>;
  return <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">{products.map((p) => <ProductCard key={p.id} product={p} />)}</div>;
}

export default function Page() {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", href: "/" }, { label: "قائمة الأمنيات" }]}>قائمة الأمنيات</PageTitle>
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <Suspense fallback={<div className="h-40" />}><Content /></Suspense>
      </section>
    </StoreShell>
  );
}
