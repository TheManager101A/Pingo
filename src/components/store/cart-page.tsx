"use client";

import Link from "next/link";
import { Hanger } from "./brand";
import { CartLine, useCart } from "./cart";

export function CartPageContent() {
  const { items, subtotal } = useCart();
  if (!items.length) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <Hanger className="h-16 w-20 text-sky" strokeWidth={4} />
        <p className="text-xl font-bold text-navy">السلة فاضية</p>
        <Link href="/shop" className="rounded-full bg-orange px-8 py-3 font-bold text-ink">تسوق الان</Link>
      </div>
    );
  }
  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <ul>{items.map((i) => <CartLine key={i.variantId} item={i} />)}</ul>
      <aside className="h-fit rounded-[24px] bg-mist p-5">
        <div className="flex justify-between text-xl font-bold">
          <span>المجموع</span>
          <span className="text-navy">₪ {new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(subtotal)}</span>
        </div>
        <p className="mt-2 text-muted">رسوم التوصيل بتتحدد عند تأكيد الطلب. الدفع عند الاستلام.</p>
        <Link href="/checkout" className="mt-5 block rounded-full bg-orange py-3.5 text-center text-lg font-bold text-ink hover:bg-orange-deep">
          إتمام الطلب
        </Link>
      </aside>
    </div>
  );
}
