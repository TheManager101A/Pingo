"use client";

import { useSyncExternalStore } from "react";
import { cartStore, type CartItem } from "@/lib/cart-store";

/* ───────── toast notifications ───────── */
type Toast = { id: number; text: string; ok: boolean };
let toasts: Toast[] = [];
let seq = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export function toast(text: string, ok = true) {
  const id = ++seq;
  toasts = [...toasts, { id, text, ok }].slice(-3);
  emit();
  window.setTimeout(() => {
    toasts = toasts.filter((t) => t.id !== id);
    emit();
  }, 3200);
}

export function Toaster() {
  const list = useSyncExternalStore(
    (f) => { subs.add(f); return () => { subs.delete(f); }; },
    () => toasts,
    () => [] as Toast[],
  );
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4">
      {list.map((t) => (
        <div key={t.id} className={`sc-toast pointer-events-auto flex items-center gap-2 rounded-full px-5 py-3 text-[15px] font-bold shadow-xl ${t.ok ? "bg-navy text-white" : "bg-white text-navy ring-2 ring-orange"}`}>
          <span aria-hidden="true" className={`flex h-6 w-6 items-center justify-center rounded-full text-sm ${t.ok ? "bg-orange text-ink" : "bg-orange text-ink"}`}>{t.ok ? "✓" : "!"}</span>
          {t.text}
        </div>
      ))}
    </div>
  );
}

/* ───────── "fly to cart" animation ───────── */
export function flyToCart(from: Element | null, src: string | null) {
  if (typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const target = document.querySelector("[data-cart-btn]");
  if (!from || !target) return;
  const a = from.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const dot = document.createElement("div");
  const size = 64;
  Object.assign(dot.style, {
    position: "fixed", zIndex: "70", left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size / 2}px`,
    width: `${size}px`, height: `${size}px`, borderRadius: "16px", pointerEvents: "none",
    background: src ? `center / cover url("${src}")` : "#F0953A", boxShadow: "0 10px 30px rgba(15,59,87,.35)", border: "3px solid #fff",
  });
  document.body.appendChild(dot);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = dot.animate(
    [
      { transform: "translate(0,0) scale(1)", opacity: 1 },
      { transform: `translate(${dx * 0.55}px, ${dy * 0.55 - 70}px) scale(.8)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx}px, ${dy}px) scale(.15)`, opacity: 0.25 },
    ],
    { duration: 750, easing: "cubic-bezier(.4,.1,.3,1)" },
  );
  anim.onfinish = () => dot.remove();
}

/** Add to the cart with feedback: flying thumbnail, toast, animated counter (the drawer stays closed). */
export function addWithFx(item: Omit<CartItem, "qty">, qty: number, from: Element | null, message: string) {
  cartStore.add(item, qty);
  cartStore.setOpen(false);
  flyToCart(from, item.image);
  toast(message);
}
