import { Footer, Header, TopBar, WhatsAppFab } from "@/components/store/chrome";
import { ProductRow } from "@/components/store/product";
import { CategoryTiles, Hero, Marquee, PromoBanners, ValueStrip } from "@/components/store/sections";
import { getLatestProducts } from "@/lib/store";

export default async function Home() {
  const latest = await getLatestProducts(4);
  return (
    <>
      <TopBar />
      <Header />
      <main>
        <Hero />
        <Marquee />
        <CategoryTiles />
        <ProductRow title="أحدث المنتجات" href="/shop" products={latest} rich />
        <PromoBanners />
        <ProductRow title="الأعلى طلباً" href="/shop" linkLabel="عرض الكل" products={[]} />
        <ProductRow title="تيشيرتات قطن" href="/c/cotton-tshirts" linkLabel="عرض المزيد" products={[]} />
        <ValueStrip />
      </main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}
