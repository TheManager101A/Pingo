import { ProductCard } from "./product";
import type { StoreProduct } from "@/lib/catalog";

export function ProductGrid({ products }: { products: StoreProduct[] }) {
  if (!products.length) {
    return (
      <div className="rounded-[20px] bg-mist p-12 text-center text-lg font-bold text-navy">
        ما في منتجات بهذا القسم حالياً. تابعنا قريباً.
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
