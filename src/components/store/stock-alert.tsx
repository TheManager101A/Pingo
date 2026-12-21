"use client";

import { useState, useTransition } from "react";
import { requestStockAlert } from "@/app/stock-alert/actions";
import { useT } from "@/lib/i18n";
import { toast } from "./fx";

export function StockAlertForm({ variantId }: { variantId: string }) {
  const t = useT();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  if (done) return <p className="rounded-2xl bg-mist p-4 font-bold text-navy">{t("تم تسجيل طلبك، رح نتواصل معك أول ما يرجع المقاس.", "Request saved. We'll contact you as soon as it is back.")}</p>;
  return (
    <form
      className="flex flex-col gap-3 rounded-2xl bg-mist p-4"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await requestStockAlert(variantId, name, phone);
          if (r.ok) return setDone(true);
          toast(r.error === "phone" ? t("رقم الهاتف غير صحيح", "Invalid phone number") : r.error === "instock" ? t("المقاس متوفر الآن، حدّث الصفحة", "Now in stock, refresh the page") : t("تعذر الحفظ، حاول لاحقاً", "Could not save, try again"), false);
        });
      }}
    >
      <strong className="text-navy">{t("هذا المقاس نفد. أبلغني لما يرجع", "Sold out. Notify me when it's back")}</strong>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("الاسم", "Name")} maxLength={80} className="rounded-xl border-2 border-line bg-white px-4 py-2.5" />
      <input value={phone} onChange={(e) => setPhone(e.target.value)} required dir="ltr" inputMode="tel" placeholder="05XXXXXXXX" className="rounded-xl border-2 border-line bg-white px-4 py-2.5" />
      <button disabled={pending} className="btn btn-primary">{t("أبلغني", "Notify me")}</button>
    </form>
  );
}
