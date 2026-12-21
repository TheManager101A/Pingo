"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useT } from "@/lib/i18n";
import { formatPrice, type StoreProduct } from "@/lib/catalog";
import { addWithFx, toast } from "./fx";

const SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

export function QuickView({ product, onClose }: { product: StoreProduct; onClose: () => void }) {
  const t = useT();
  const imgRef = useRef<HTMLDivElement>(null);
  const colors = useMemo(() => {
    const m = new Map<string, string | null>();
    product.variants.forEach((v) => v.color && !m.has(v.color) && m.set(v.color, v.colorHex));
    return [...m.entries()].map(([name, hex]) => ({ name, hex }));
  }, [product.variants]);
  const sizes = useMemo(
    () => [...new Set(product.variants.map((v) => v.size).filter(Boolean) as string[])].sort((a, b) => SIZE_ORDER.indexOf(a) - SIZE_ORDER.indexOf(b)),
    [product.variants],
  );
  const [color, setColor] = useState<string | null>(colors[0]?.name ?? null);
  const [size, setSize] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const variantFor = (s: string | null) => product.variants.find((v) => (v.size ?? null) === s && (v.color ?? null) === (color ?? null));
  const current = size || !sizes.length ? variantFor(size) : undefined;
  const price = current ? (current.salePrice ?? current.price) : product.price;
  const name = t(product.name, product.nameEn);
  const images = product.images.length ? product.images : [];

  function add() {
    if (sizes.length && !size) return toast(t("اختر المقاس أولاً", "Choose a size first"), false);
    if (!current) return toast(t("هذا الخيار غير متوفر", "This option is not available"), false);
    if (current.stock < qty) return toast(t("الكمية المطلوبة غير متوفرة", "Requested quantity is not available"), false);
    addWithFx(
      { variantId: current.id, slug: product.slug, name: product.name, nameEn: product.nameEn, size: current.size, color: current.color, price: current.salePrice ?? current.price, image: images[0] ?? null },
      qty,
      imgRef.current,
      t("انضافت للسلة", "Added to cart"),
    );
    onClose();
  }

  const chip = (sel: boolean, off = false) =>
    `min-w-11 rounded-full border-2 px-3.5 py-1.5 font-bold transition ${sel ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-brand"} ${off ? "cursor-not-allowed line-through opacity-40" : ""}`;

  return createPortal(
    <div className="fixed inset-0 z-[55] flex items-end justify-center sm:items-center" role="dialog" aria-modal="true" aria-label={name}>
      <button aria-label={t("إغلاق", "Close")} onClick={onClose} className="absolute inset-0 bg-navy/60 backdrop-blur-sm" />
      <div className="sc-modal relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px] md:grid-cols-2">
        <button aria-label={t("إغلاق", "Close")} onClick={onClose} className="absolute end-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-xl shadow hover:bg-mist">✕</button>
        <div className="bg-mist p-3">
          <div ref={imgRef} className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-white">
            {images[active] && <Image src={images[active]} alt={name} fill sizes="(min-width:768px) 420px, 90vw" className="object-cover" />}
          </div>
          {images.length > 1 && (
            <div className="mt-2 grid grid-cols-5 gap-2">
              {images.slice(0, 5).map((u, i) => (
                <button key={u} onClick={() => setActive(i)} aria-label={`${t("صورة", "Image")} ${i + 1}`} className={`relative aspect-square overflow-hidden rounded-lg border-2 ${i === active ? "border-brand" : "border-transparent"}`}>
                  <Image src={u} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4 p-6 md:p-8">
          <h2 className="pe-10 font-display text-3xl font-extrabold leading-tight text-navy">{name}</h2>
          <div className="flex items-baseline gap-3">
            <span className="text-2xl font-extrabold text-navy">{formatPrice(price)}</span>
            {product.salePrice && !current && <span className="text-lg text-muted line-through">{formatPrice(product.salePrice)}</span>}
          </div>
          {colors.length > 0 && (
            <div className="flex flex-wrap gap-2.5">
              {colors.map((c) => (
                <button key={c.name} aria-label={c.name} aria-pressed={color === c.name} onClick={() => { setColor(c.name); setSize(null); }} className={`h-9 w-9 rounded-full border-2 border-white shadow ring-2 ${color === c.name ? "ring-navy" : "ring-line"}`} style={{ background: c.hex ?? "#ccc" }} />
              ))}
            </div>
          )}
          {sizes.length > 0 && (
            <div>
              <div className="mb-2 font-bold">{t("المقاس", "Size")}</div>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => {
                  const v = variantFor(s);
                  const out = !v || v.stock <= 0;
                  return <button key={s} disabled={out} aria-pressed={size === s} onClick={() => setSize(s)} className={chip(size === s, out)}>{s}</button>;
                })}
              </div>
            </div>
          )}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full border-2 border-line px-2 py-1" dir="ltr">
              <button aria-label={t("نقصان", "Decrease")} onClick={() => setQty(Math.max(1, qty - 1))} className="h-8 w-8 text-xl font-bold">−</button>
              <span className="w-6 text-center font-bold">{qty}</span>
              <button aria-label={t("زيادة", "Increase")} onClick={() => setQty(Math.min(20, qty + 1))} className="h-8 w-8 text-xl font-bold">+</button>
            </div>
            <button onClick={add} className="btn btn-primary btn-lg flex-1">{t("أضف إلى السلة", "Add to cart")}</button>
          </div>
          <Link href={`/p/${product.slug}`} onClick={onClose} className="font-bold text-brand underline underline-offset-4">{t("عرض تفاصيل المنتج", "View full details")}</Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
