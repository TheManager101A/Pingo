"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import type { Zone } from "@/lib/settings";
import { placeOrder, type CheckoutState } from "@/app/checkout/actions";
import { useT } from "@/lib/i18n";
import { Hanger } from "./brand";
import { useCart } from "./cart";

const money = (v: number) => `₪ ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(v)}`;
const field =
  "w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-[17px] outline-none transition focus:border-brand";

export function CheckoutForm({ deliveryFee: baseFee = 0, offers, zones = [] }: { deliveryFee?: number; zones?: Zone[]; offers?: { freeOver: number; qtyMin: number; qtyPercent: number } }) {
  const { items, subtotal, count } = useCart();
  const t = useT();
  const [zoneKey, setZoneKey] = useState<string>("");
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, {});

  if (!items.length) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center">
        <Hanger className="h-16 w-20 text-sky" strokeWidth={4} />
        <p className="text-xl font-bold text-navy">{t("السلة فاضية", "Your cart is empty")}</p>
        <Link href="/shop" className="btn btn-primary">{t("تسوق الان", "Shop now")}</Link>
      </div>
    );
  }

  const o = offers ?? { freeOver: 0, qtyMin: 0, qtyPercent: 0 };
  const discount = o.qtyMin > 0 && o.qtyPercent > 0 && count >= o.qtyMin ? Math.round(subtotal * Math.min(o.qtyPercent, 90)) / 100 : 0;
  const freeShip = o.freeOver > 0 && subtotal - discount >= o.freeOver;
  const zone = zones.find((z) => z.key === (zoneKey || zones[0]?.key));
  const deliveryFee = freeShip ? 0 : zone ? zone.fee : baseFee;
  const v = state.values ?? {};
  return (
    <form action={action} className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
      <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ variantId: i.variantId, qty: i.qty })))} />
      <div className="flex flex-col gap-4">
        <h2 className="font-display text-2xl font-extrabold text-navy">{t("بيانات التوصيل", "Delivery details")}</h2>
        <p className="text-muted">{t("ما بتحتاج حساب. عبّي بياناتك وبنتواصل معك لتأكيد الطلب.", "No account needed. Fill in your details and we will contact you to confirm the order.")}</p>
        <label className="flex flex-col gap-1.5 font-bold">{t("الاسم الكامل", "Full name")}
          <input name="name" required minLength={2} maxLength={80} autoComplete="name" defaultValue={v.name} className={field} />
        </label>
        <label className="flex flex-col gap-1.5 font-bold">{t("رقم الهاتف", "Phone number")}
          <input name="phone" required type="tel" inputMode="tel" dir="ltr" autoComplete="tel" placeholder="05XXXXXXXX" defaultValue={v.phone} className={`${field} text-end`} />
        </label>
        {zones.length > 0 && (
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1.5 font-bold">{t("منطقة التوصيل", "Delivery area")}</legend>
            {zones.map((z, k) => (
              <label key={z.key} className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border-2 border-line bg-white px-4 py-3 has-[:checked]:border-brand has-[:checked]:bg-mist">
                <span className="flex items-center gap-3">
                  <input type="radio" name="zone" value={z.key} required checked={(zoneKey || zones[0].key) === z.key} onChange={() => setZoneKey(z.key)} defaultChecked={k === 0} className="h-5 w-5 accent-[#2A7AAB]" />
                  <span className="font-bold">{t(z.name, z.nameEn ?? z.name)}</span>
                </span>
                <span className="text-muted">{z.fee > 0 ? money(z.fee) : t("مجاني", "Free")}</span>
              </label>
            ))}
          </fieldset>
        )}
        <label className="flex flex-col gap-1.5 font-bold">{t("المدينة", "City")}
          <input name="city" required maxLength={60} autoComplete="address-level2" defaultValue={v.city} className={field} />
        </label>
        <label className="flex flex-col gap-1.5 font-bold">{t("العنوان بالتفصيل", "Full address")}
          <textarea name="address" required rows={3} maxLength={250} autoComplete="street-address" defaultValue={v.address} className={field} />
        </label>
        <label className="flex flex-col gap-1.5 font-bold">{t("ملاحظات (اختياري)", "Notes (optional)")}
          <textarea name="note" rows={2} maxLength={500} defaultValue={v.note} className={field} />
        </label>
      </div>

      <aside className="h-fit rounded-[24px] bg-mist p-5">
        <h2 className="mb-3 font-display text-2xl font-extrabold text-navy">{t("ملخص الطلب", "Order summary")}</h2>
        <ul>
          {items.map((i) => (
            <li key={i.variantId} className="flex gap-3 border-b border-line py-3">
              <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-white">
                {i.image && <Image src={i.image} alt={t(i.name, i.nameEn)} fill sizes="56px" className="object-cover" />}
              </div>
              <div className="flex-1 text-[15px]">
                <div className="font-bold">{t(i.name, i.nameEn)}</div>
                <div className="text-muted">{[i.size && `${t("مقاس", "Size")} ${i.size}`, i.color, `× ${i.qty}`].filter(Boolean).join(" · ")}</div>
              </div>
              <span className="font-bold">{money(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 flex flex-col gap-2">
          <div className="flex justify-between"><dt>{t("المجموع", "Subtotal")}</dt><dd className="font-bold">{money(subtotal)}</dd></div>
          {discount > 0 && <div className="flex justify-between text-green-700"><dt>{t("خصم الكمية", "Quantity discount")} ({o.qtyPercent}%)</dt><dd className="font-bold">−{money(discount)}</dd></div>}
          <div className="flex justify-between"><dt>{t("التوصيل", "Delivery")}</dt><dd className={deliveryFee > 0 ? "" : freeShip ? "font-bold text-green-700" : "text-muted"}>{freeShip ? t("مجاني", "Free") : deliveryFee > 0 ? money(deliveryFee) : t("يُحدد عند التأكيد", "Set on confirmation")}</dd></div>
          {(deliveryFee > 0 || discount > 0 || freeShip) && <div className="flex justify-between text-lg"><dt>{t("الإجمالي", "Total")}</dt><dd className="font-extrabold">{money(subtotal - discount + deliveryFee)}</dd></div>}
          {o.freeOver > 0 && !freeShip && <p className="rounded-xl bg-mist p-3 text-sm font-bold text-navy">{t(`أضف بقيمة ${money(o.freeOver - subtotal + discount)} للحصول على توصيل مجاني`, `Add ${money(o.freeOver - subtotal + discount)} more for free delivery`)}</p>}
          {o.qtyMin > 0 && o.qtyPercent > 0 && count < o.qtyMin && <p className="rounded-xl bg-peach p-3 text-sm font-bold text-navy">{t(`اشترِ ${o.qtyMin} قطع أو أكثر واحصل على خصم ${o.qtyPercent}%`, `Buy ${o.qtyMin}+ items and get ${o.qtyPercent}% off`)}</p>}
          <div className="flex justify-between"><dt>{t("الدفع", "Payment")}</dt><dd className="font-bold">{t("عند الاستلام", "Cash on delivery")}</dd></div>
        </dl>
        {state.error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 font-bold text-red-700">{state.error}</p>}
        <button disabled={pending} className="btn btn-primary btn-lg btn-block mt-5">
          {pending ? t("جاري الإرسال...", "Sending...") : t("تأكيد الطلب", "Place order")}
        </button>
      </aside>
    </form>
  );
}
