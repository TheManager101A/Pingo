"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { T } from "@/lib/i18n";
import { formatPrice, type StoreProduct } from "@/lib/catalog";
import { Hanger, SectionTitle } from "./brand";
import { QuickView } from "./quick-view";
import { Reveal } from "./reveal";
import { WishlistButton } from "./wishlist-button";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

function Placeholder({ ratio }: { ratio: string }) {
  return (
    <div className={`flex w-full items-center justify-center bg-mist text-sky ${ratio}`}>
      <Hanger className="h-14 w-16" strokeWidth={4} />
    </div>
  );
}

const roundBtn =
  "flex h-10 w-10 items-center justify-center rounded-full bg-white text-navy shadow-sm transition hover:bg-orange hover:scale-110";

export function ProductCard({
  product,
  fallbackName,
  rich = true,
}: {
  product?: StoreProduct;
  fallbackName?: string;
  rich?: boolean;
}) {
  const [quick, setQuick] = useState(false);
  const ratio = rich ? "aspect-[4/5]" : "aspect-square";
  const discount =
    product && product.salePrice && product.price
      ? Math.round((1 - product.price / product.salePrice) * 100)
      : null;
  const soldOut = !!product && product.variants.length > 0 && product.variants.every((v) => v.stock <= 0);
  const sizes = product
    ? [...new Map(product.variants.filter((v) => v.size).map((v) => [v.size as string, 0])).keys()].map((s) => ({
        s,
        out: !product.variants.some((v) => v.size === s && v.stock > 0),
      })).sort((a, b) => SIZE_ORDER.indexOf(a.s) - SIZE_ORDER.indexOf(b.s))
    : [];
  const second = product?.images[1];
  return (
    <article className="group flex flex-col overflow-hidden rounded-[20px] border border-line bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative overflow-hidden">
        {product?.image ? (
          <Link href={`/p/${product.slug}`} aria-label={product.name} className="relative block">
            <Image src={product.image} alt={product.name} width={600} height={750} className={`w-full object-cover transition duration-500 group-hover:scale-105 ${ratio} ${second ? "group-hover:opacity-0" : ""}`} />
            {second && (
              <Image src={second} alt="" width={600} height={750} className={`absolute inset-0 w-full object-cover opacity-0 transition duration-500 group-hover:scale-105 group-hover:opacity-100 ${ratio}`} />
            )}
          </Link>
        ) : (
          <Placeholder ratio={ratio} />
        )}
        <div className="absolute end-3 top-3 flex flex-col items-end gap-1.5">
          {discount ? (
            <span dir="ltr" className="rounded-full bg-orange px-3 py-1 text-[13px] font-bold text-ink">-{discount}%</span>
          ) : null}
          {product?.isNew && (
            <span className="rounded-full bg-navy px-3 py-1 text-[13px] font-bold text-white"><T ar="جديد" en="New" /></span>
          )}
          {soldOut && (
            <span className="rounded-full bg-white px-3 py-1 text-[13px] font-bold text-navy ring-1 ring-line"><T ar="نفذت الكمية" en="Sold out" /></span>
          )}
        </div>
        {rich && (
          <div className="absolute start-2.5 top-2.5 flex flex-col gap-2">
            {product && <WishlistButton productId={product.id} className={roundBtn} />}
            {product && (
              <button type="button" onClick={() => setQuick(true)} aria-label="نظرة سريعة / Quick view" className={roundBtn}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
              </button>
            )}
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 px-4 pb-4 pt-3.5">
        <Link href={product ? `/p/${product.slug}` : "#"} className="text-[17px] font-bold leading-snug">
          {product ? <T ar={product.name} en={product.nameEn} /> : (fallbackName ?? "اسم المنتج")}
        </Link>
        <div className="flex items-baseline gap-2.5">
          <span className="text-lg font-extrabold text-navy">{product ? formatPrice(product.price) : "₪ [السعر]"}</span>
          {product?.salePrice && (
            <span className="text-[15px] text-muted line-through">{formatPrice(product.salePrice)}</span>
          )}
        </div>
        {sizes.length > 0 && (
          <div className="flex flex-wrap gap-1.5" aria-label="المقاسات المتوفرة">
            {sizes.map(({ s, out }) => (
              <span key={s} className={`rounded-md border px-2 py-0.5 text-xs font-bold ${out ? "border-line text-muted/60 line-through" : "border-brand/40 text-navy"}`}>{s}</span>
            ))}
          </div>
        )}
        {rich && (
          <Link href={product ? `/p/${product.slug}` : "#"} className="btn btn-secondary mt-1">
            <T ar="اختر الخيارات" en="Select options" />
          </Link>
        )}
      </div>
      {quick && product && <QuickView product={product} onClose={() => setQuick(false)} />}
    </article>
  );
}

const PLACEHOLDER_NAMES = ["قميص نسخة اللاعبين", "تيشيرت قطن", "طقم تدريب", "شورت رياضي"];

export function ProductRow({
  title,
  href,
  linkLabel,
  products,
  rich = false,
}: {
  title: React.ReactNode;
  href: string;
  linkLabel?: React.ReactNode;
  products: StoreProduct[];
  rich?: boolean;
}) {
  return (
    <section className="mx-auto max-w-none px-4 pt-16 md:px-8 xl:px-14">
      <Reveal>
        <SectionTitle href={href} linkLabel={linkLabel ?? <T ar="مشاهدة الكل" en="View all" />}>{title}</SectionTitle>
      </Reveal>
      <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4 2xl:grid-cols-5">
        {products.length
          ? products.map((p, i) => (
              <Reveal key={p.id} delay={i * 80}><ProductCard product={p} rich={rich} /></Reveal>
            ))
          : PLACEHOLDER_NAMES.map((n, i) => (
              <Reveal key={n} delay={i * 80}><ProductCard fallbackName={n} rich={rich} /></Reveal>
            ))}
      </div>
    </section>
  );
}
