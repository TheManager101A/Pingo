import type { Metadata } from "next";
import { ProductGrid } from "@/components/store/grid";
import { PageTitle, StoreShell } from "@/components/store/shell";
import { getAllProducts } from "@/lib/store";

export const metadata: Metadata = { title: "آخر المنتجات | Pingo" };

export default async function ShopPage() {
  const products = await getAllProducts();
  return (
    <StoreShell>
      <PageTitle crumbs={[{ label: "الرئيسية", href: "/" }, { label: "آخر المنتجات" }]}>آخر المنتجات</PageTitle>
      <section className="mx-auto max-w-7xl px-4 py-10 md:px-8">
        <ProductGrid products={products} />
      </section>
    </StoreShell>
  );
}
