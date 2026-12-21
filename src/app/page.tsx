import { ProductRow } from "@/components/store/product";
import { HeroCampaigns } from "@/components/store/hero-campaign";
import { getHeroCampaigns } from "@/lib/hero";
import { HeroStage, type StageItem, type StageScene } from "@/components/store/hero-stage";
import { CategoryTiles, Marquee, PromoBanners, ValueStrip } from "@/components/store/sections";
import { StoreShell } from "@/components/store/shell";
import { Suspense } from "react";
import { T } from "@/lib/i18n";
import { getBanners } from "@/lib/settings";
import type { StoreProduct } from "@/lib/catalog";
import { getCategory, getCategoryProducts, getLatestProducts } from "@/lib/store";

async function CottonRow() {
  const category = await getCategory("cotton-tshirts");
  const products = category ? await getCategoryProducts(category.id) : [];
  if (!products.length) return null;
  return <ProductRow title={<T ar="تيشيرتات قطن" en="Cotton T-shirts" />} href="/c/cotton-tshirts" linkLabel={<T ar="عرض المزيد" en="See more" />} products={products.slice(0, 4)} />;
}

const COTTON_SHOWCASE: StageItem[] = [
  { key: "argentina", name: "هودي الأرجنتين", nameEn: "Argentina hoodie", image: "/hero/cotton-argentina.jpg", href: "/c/cotton-tshirts" },
  { key: "brazil", name: "هودي البرازيل", nameEn: "Brazil hoodie", image: "/hero/cotton-brazil.jpg", href: "/c/cotton-tshirts" },
  { key: "bayern", name: "سويت بايرن", nameEn: "Bayern sweatshirt", image: "/hero/cotton-bayern.jpg", href: "/c/cotton-tshirts" },
  { key: "barca", name: "سويت برشلونة", nameEn: "Barcelona sweatshirt", image: "/hero/cotton-barca-white.jpg", href: "/c/cotton-tshirts" },
];

async function itemsOf(slug: string): Promise<StageItem[]> {
  const category = await getCategory(slug);
  const products: StoreProduct[] = category ? await getCategoryProducts(category.id) : [];
  return products
    .filter((p) => p.image)
    .slice(0, 4)
    .map((p) => ({ key: p.id, name: p.name, nameEn: p.nameEn, image: p.image as string, href: `/p/${p.slug}` }));
}

async function HeroScenes() {
  const campaigns = await getHeroCampaigns();
  if (campaigns.length) return <HeroCampaigns campaigns={campaigns} />;
  const [formula, football] = await Promise.all([itemsOf("formula-tshirts"), itemsOf("player-version")]);
  const scenes: StageScene[] = [
    { key: "formula", tab: "فورميلا", tabEn: "Formula", title: "جكيتات فورميلا", titleEn: "Formula jackets", text: "جكيتات مطرزة بماركات السيارات. سرعة وستايل بكل غرزة.", textEn: "Embroidered jackets of the car brands. Speed and style in every stitch.", href: "/c/formula-tshirts", items: formula },
    { key: "football", tab: "الملاعب", tabEn: "Football", title: "نسخة اللاعبين", titleEn: "Player version", text: "قمصان وأطقم الأندية والمنتخبات بنفس شكل الملعب.", textEn: "Club and national-team shirts and kits, just like on the pitch.", href: "/c/player-version", items: football },
    { key: "cotton", tab: "قطن شتوي", tabEn: "Winter cotton", title: "هوديز قطن", titleEn: "Cotton hoodies", text: "دفا الشتا بروح الملعب. قطن ثقيل وقصّات مريحة.", textEn: "Winter warmth with a football soul. Heavy cotton, relaxed fits.", href: "/c/cotton-tshirts", items: COTTON_SHOWCASE },
  ];
  return <HeroStage scenes={scenes} />;
}

export default async function Home() {
  const [latest, banners] = await Promise.all([getLatestProducts(4), getBanners()]);
  return (
    <StoreShell>
      <Suspense fallback={<div className="mx-auto h-[40rem] max-w-none px-4 pt-8 md:px-8 xl:px-14"><div className="h-full rounded-[36px] bg-brand" /></div>}>
        <HeroScenes />
      </Suspense>
      <Marquee />
      <CategoryTiles />
      <ProductRow title={<T ar="أحدث المنتجات" en="Newest products" />} href="/shop" products={latest} rich />
      <PromoBanners banners={banners.filter((b) => b.placement === "promo")} />
      <CottonRow />
      <ValueStrip />
    </StoreShell>
  );
}
