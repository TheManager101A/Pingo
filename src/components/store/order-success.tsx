"use client";

import Link from "next/link";
import { useEffect } from "react";
import { cartStore } from "@/lib/cart-store";

export function OrderSuccess({ number }: { number: string | null }) {
  useEffect(() => {
    cartStore.clear();
  }, []);
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center gap-4 py-16 text-center">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-orange text-4xl font-bold text-ink" aria-hidden="true">✓</div>
      <h2 className="font-display text-3xl font-extrabold text-navy">وصلنا طلبك</h2>
      {number && <p className="text-xl">رقم الطلب: <strong dir="ltr" className="text-navy">#{number}</strong></p>}
      <p className="leading-8 text-muted">رح نتواصل معك على رقمك لتأكيد الطلب وتحديد رسوم التوصيل. الدفع عند الاستلام.</p>
      <Link href="/" className="mt-2 rounded-full bg-orange px-8 py-3 font-bold text-ink hover:bg-orange-deep">متابعة التسوق</Link>
    </div>
  );
}
