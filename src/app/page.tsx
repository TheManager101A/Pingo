import { ProductRow } from "@/components/store/product";
import { CategoryTiles, Hero, Marquee, PromoBanners, ValueStrip } from "@/components/store/sections";
import { StoreShell } from "@/components/store/shell";
import { getCategory, getCategoryProducts, getLatestProducts } from "@/lib/store";

async function CottonRow() {
  const category = await getCategory("cotton-tshirts");
  const products = category ? await getCategoryProducts(category.id) : [];
  if (!products.length) return null;
  return <ProductRow title="تيشيرتات قطن" href="/c/cotton-tshirts" linkLabel="عرض المزيد" products={products.slice(0, 4)} />;
}

export default async function Home() {
  const latest = await getLatestProducts(4);
  return (
    <StoreShell>
      <Hero />
      <Marquee />
      <CategoryTiles />
      <ProductRow title="أحدث المنتجات" href="/shop" products={latest} rich />
      <PromoBanners />
      <CottonRow />
      <ValueStrip />
    </StoreShell>
  );
}
