import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductCard } from "@/components/store/product";
import { PageTitle, StoreShell } from "@/components/store/shell";
import { searchProducts } from "@/lib/store";

export const metadata: Metadata = { title: "بحث | Pingo" };

async function Results({ sp }: { sp: Promise<{ q?: string }> }) {
  const q = ((await sp).q ?? "").trim().slice(0, 60);
  if (!q) return <p className="text-muted">اكتب اسم المنتج اللي بتدور عليه.</p>;
  const products = await searchProducts(q);
  if (!products.length) return <p className="text-lg text-muted">ما لقينا نتائج لـ «{q}». جرّب كلمة ثانية.</p>;
  return (
    <>
      <p className="mb-6 text-muted">{products.length} نتيجة لـ «{q}»</p>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </>
  );
}

export default function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", href: "/" }, { label: "بحث" }]}>بحث</PageTitle>
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <form action="/search" className="mb-8 flex max-w-xl gap-3">
          <input name="q" placeholder="ابحث عن منتج" autoFocus className="w-full rounded-full border-2 border-line px-5 py-3 text-lg outline-none focus:border-brand" aria-label="بحث" />
          <button className="rounded-full bg-orange px-8 font-bold text-ink hover:bg-orange-deep">بحث</button>
        </form>
        <Suspense fallback={<div className="h-40" />}><Results sp={searchParams} /></Suspense>
      </section>
    </StoreShell>
  );
}
