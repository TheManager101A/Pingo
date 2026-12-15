"use client";

import Image from "next/image";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { cartStore, cartTotals, type CartItem } from "@/lib/cart-store";
import { Hanger } from "./brand";

export function useCart() {
  const s = useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, cartStore.getServerSnapshot);
  return { ...s, ...cartTotals(s.items) };
}

const money = (v: number) => `₪ ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(v)}`;

export function CartButton({ className }: { className: string }) {
  const { count } = useCart();
  return (
    <button aria-label="السلة" onClick={() => cartStore.setOpen(true)} className={`${className} relative`}>
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 016 0v2" /></svg>
      <span className="absolute start-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-orange px-1 text-[11px] font-bold text-ink">
        {count}
      </span>
    </button>
  );
}

export function QtyControl({ item }: { item: CartItem }) {
  const btn = "flex h-8 w-8 items-center justify-center rounded-full border border-line text-lg font-bold text-navy hover:bg-mist";
  return (
    <div className="flex items-center gap-2" dir="ltr">
      <button aria-label="نقصان" className={btn} onClick={() => cartStore.setQty(item.variantId, item.qty - 1)}>−</button>
      <span className="w-6 text-center font-bold">{item.qty}</span>
      <button aria-label="زيادة" className={btn} onClick={() => cartStore.setQty(item.variantId, item.qty + 1)}>+</button>
    </div>
  );
}

export function CartLine({ item }: { item: CartItem }) {
  return (
    <li className="flex gap-3 border-b border-line py-4">
      <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl bg-mist">
        {item.image ? (
          <Image src={item.image} alt={item.name} fill sizes="80px" className="object-cover" />
        ) : (
          <Hanger className="m-auto mt-8 h-8 w-10 text-sky" strokeWidth={4} />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5">
        <Link href={`/p/${item.slug}`} onClick={() => cartStore.setOpen(false)} className="font-bold leading-snug">{item.name}</Link>
        <span className="text-sm text-muted">
          {[item.size && `المقاس ${item.size}`, item.color].filter(Boolean).join(" · ")}
        </span>
        <div className="mt-auto flex items-center justify-between">
          <QtyControl item={item} />
          <span className="font-extrabold text-navy">{money(item.price * item.qty)}</span>
        </div>
      </div>
      <button aria-label="حذف" onClick={() => cartStore.remove(item.variantId)} className="self-start text-muted hover:text-ink">✕</button>
    </li>
  );
}

export function CartDrawer() {
  const { items, open, subtotal } = useCart();
  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={() => cartStore.setOpen(false)}
        className={`absolute inset-0 bg-navy/50 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        role="dialog"
        aria-label="سلة التسوق"
        className={`absolute inset-y-0 start-0 flex w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ${
          open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between bg-brand px-5 py-4 text-white">
          <h2 className="font-display text-2xl font-extrabold">سلة التسوق</h2>
          <button aria-label="إغلاق" onClick={() => cartStore.setOpen(false)} className="text-2xl">✕</button>
        </div>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <Hanger className="h-16 w-20 text-sky" strokeWidth={4} />
            <p className="text-lg font-bold text-navy">السلة فاضية</p>
            <Link href="/shop" onClick={() => cartStore.setOpen(false)} className="rounded-full bg-orange px-8 py-2.5 font-bold text-ink">
              تسوق الان
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto px-5">{items.map((i) => <CartLine key={i.variantId} item={i} />)}</ul>
            <div className="flex flex-col gap-3 border-t border-line p-5">
              <div className="flex justify-between text-lg font-bold">
                <span>المجموع</span>
                <span className="text-navy">{money(subtotal)}</span>
              </div>
              <Link href="/checkout" onClick={() => cartStore.setOpen(false)} className="rounded-full bg-orange py-3 text-center text-lg font-bold text-ink hover:bg-orange-deep">
                إتمام الطلب
              </Link>
              <Link href="/cart" onClick={() => cartStore.setOpen(false)} className="text-center font-bold text-brand">
                عرض السلة
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
