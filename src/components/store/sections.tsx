import Image from "next/image";
import Link from "next/link";
import type { Banner } from "@/lib/settings";
import { CATEGORY_TILES } from "@/lib/catalog";
import { T } from "@/lib/i18n";
import { Hanger, SectionTitle } from "./brand";

export function Hero({ banner }: { banner?: Banner }) {
  return (
    <section className="mx-auto max-w-none px-4 pt-6 md:px-8 xl:px-14 md:pt-8">
      <div className="relative flex flex-wrap items-center gap-8 overflow-hidden rounded-[28px] bg-brand p-5 pb-12 md:gap-12 md:rounded-[36px] md:p-14">
        <Hanger
          className="pointer-events-none absolute -bottom-14 -start-10 h-72 w-[22rem] text-white opacity-[0.14]"
          strokeWidth={3}
        />
        <div className="relative order-2 flex min-w-[min(18rem,100%)] flex-1 flex-col items-start gap-5 md:order-1">
          <span className="rounded-full bg-white px-4 py-1.5 text-sm font-bold text-navy"><T ar="تشكيلة 2026/27" en="2026/27 collection" /></span>
          <h1 dir="ltr" className="ltr:text-left rtl:text-right font-display text-5xl font-extrabold leading-[1.05] text-white md:text-7xl">
            Your Mood..<br />Your Shirt
          </h1>
          <div aria-hidden="true" className="h-2.5 w-36 rounded-full bg-orange" />
          <p className="max-w-md text-lg leading-8 text-white md:text-xl">
            <T ar="تيشيرتات، قمصان نسخة اللاعبين وأطقم التدريبات. اختار مقاسك ولونك واطلب أونلاين." en="T-shirts, player-version shirts and training kits. Pick your size and colour and order online." />
          </p>
          <div className="flex flex-wrap gap-3.5">
            <Link href="/shop" className="btn btn-primary btn-lg">
              <T ar="تسوق الان" en="Shop now" />
            </Link>
            <Link href="/shop" className="btn btn-light btn-lg">
              <T ar="آخر المنتجات" en="Latest products" />
            </Link>
          </div>
        </div>
        <div className="relative order-1 min-w-[min(18rem,100%)] flex-1 pb-6 pe-6 md:order-2">
          <div aria-hidden="true" className="absolute inset-y-6 bottom-0 end-0 start-6 rounded-[28px] bg-orange md:rounded-[32px]" />
          <div className="relative flex aspect-[5/4] w-full items-center justify-center rounded-[24px] bg-sky text-lg font-semibold text-navy md:rounded-[28px]">
            {banner ? (
              <Link href={banner.href ?? "/shop"} className="absolute inset-0">
                <Image src={banner.image} alt={banner.title ?? ""} fill sizes="(min-width:768px) 40vw, 90vw" className="rounded-[24px] object-cover md:rounded-[28px]" />
              </Link>
            ) : "Pingo"}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Marquee() {
  return (
    <div
      dir="ltr"
      aria-hidden="true"
      className="mt-12 overflow-hidden whitespace-nowrap bg-orange py-3.5 text-center font-display text-2xl font-extrabold text-navy"
    >
      {Array.from({ length: 4 }).map((_, i) => (
        <span key={i}>{i > 0 && <span className="px-3">·</span>}Your Mood.. Your Shirt</span>
      ))}
    </div>
  );
}

export function CategoryTiles() {
  return (
    <section className="mx-auto max-w-none px-4 pt-16 md:px-8 xl:px-14">
      <SectionTitle><T ar="تصفح التصنيفات" en="Browse categories" /></SectionTitle>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-5">
        {CATEGORY_TILES.map((c, i) => (
          <Link
            key={c.href}
            href={c.href}
            className={`group flex flex-col items-center gap-3.5 rounded-[28px] p-3.5 pb-5 transition hover:-translate-y-1 ${i % 2 ? "bg-peach" : "bg-mist"}`}
          >
            <div className="flex aspect-square w-full items-center justify-center rounded-[20px] bg-white text-sky">
              <Hanger className="h-12 w-14" strokeWidth={4} />
            </div>
            <span className="text-center text-[17px] font-bold text-ink"><T ar={c.label} en={c.en} /></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

const PROMOS = [
  { title: "تيشيرتات 2026/27", en: "T-shirts 2026/27", href: "/c/tshirts-2026-27", bg: "bg-sky" },
  { title: "قمصان نسخة اللاعبين", en: "Player version shirts", href: "/c/player-version", bg: "bg-peach" },
  { title: "أطقم التدريبات", en: "Training kits", href: "/c/training-kits", bg: "bg-sky" },
];

const PROMO_STYLE = [
  "from-sky via-mist to-white",
  "from-peach via-white to-mist",
  "from-sky via-white to-peach",
];

export function PromoBanners({ banners = [] }: { banners?: Banner[] }) {
  const wrap = "mx-auto grid max-w-none gap-5 px-4 pt-16 md:grid-cols-3 md:px-8 xl:px-14";
  const card = "group relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-[28px] p-6 text-center shadow-sm ring-1 ring-line transition duration-300 hover:-translate-y-1 hover:shadow-xl";
  if (banners.length) {
    return (
      <section className={wrap}>
        {banners.slice(0, 3).map((b) => (
          <Link key={b.id} href={b.href ?? "/shop"} className={`${card} bg-sky`}>
            <Image src={b.image} alt="" fill sizes="(min-width:768px) 33vw, 90vw" className="object-cover transition duration-500 group-hover:scale-105" />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/25 to-navy/10" />
            <span className="relative flex flex-col items-center gap-4">
              {b.title && <span className="font-display text-3xl font-extrabold leading-tight text-white drop-shadow md:text-[2rem]">{b.title}</span>}
              <span className="btn btn-primary"><T ar="تسوق الان" en="Shop now" /></span>
            </span>
          </Link>
        ))}
      </section>
    );
  }
  return (
    <section className={wrap}>
      {PROMOS.map((p, i) => (
        <Link key={p.href} href={p.href} className={`${card} bg-gradient-to-br ${PROMO_STYLE[i % 3]}`}>
          <span aria-hidden="true" className="absolute -top-10 -start-10 h-40 w-40 rounded-full bg-brand/10" />
          <span aria-hidden="true" className="absolute -bottom-12 -end-12 h-52 w-52 rounded-full bg-orange/15" />
          <span aria-hidden="true" className="absolute end-8 top-8 h-3 w-3 rounded-full bg-orange" />
          <span aria-hidden="true" className="absolute bottom-10 start-9 h-2.5 w-2.5 rounded-full bg-brand" />
          <span className="relative flex flex-col items-center gap-5">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-md ring-1 ring-line">
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#2a7aab" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 3l-5 3 2 4 3-1v12h8V9l3 1 2-4-5-3a4 4 0 01-8 0z" /></svg>
            </span>
            <span className="font-display text-3xl font-extrabold leading-tight text-navy"><T ar={p.title} en={p.en} /></span>
            <span className="btn btn-primary"><T ar="تسوق الان" en="Shop now" /></span>
          </span>
        </Link>
      ))}
    </section>
  );
}

const PERKS = [
  { title: "توصيل لكل المدن", en: "Delivery to all cities", text: "برسوم واضحة حسب منطقتك", textEn: "Clear fees by your area", d: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 18a2 2 0 100 .01M17 18a2 2 0 100 .01" },
  { title: "الدفع عند الاستلام", en: "Cash on delivery", text: "ادفع لما توصلك الطلبية", textEn: "Pay when your order arrives", d: "M3 6h18v12H3zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5" },
  { title: "سياسة التبديل والإرجاع", en: "Exchange & return policy", text: "واضحة ومكتوبة قبل ما تطلب", textEn: "Clear and written before you order", d: "M4 12a8 8 0 0114-5l2-2v6h-6l2.2-2.2A5 5 0 007 12m13 0a8 8 0 01-14 5l-2 2v-6h6l-2.2 2.2A5 5 0 0017 12" },
];

export function ValueStrip() {
  return (
    <section className="mt-16 bg-mist">
      <div className="mx-auto grid max-w-none gap-6 px-4 py-9 md:grid-cols-3 md:px-8 xl:px-14">
        {PERKS.map((p) => (
          <div key={p.title} className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-line bg-white">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2a7aab" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={p.d} /></svg>
            </span>
            <div>
              <div className="text-lg font-bold"><T ar={p.title} en={p.en} /></div>
              <div className="text-[15px] text-muted"><T ar={p.text} en={p.textEn} /></div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
