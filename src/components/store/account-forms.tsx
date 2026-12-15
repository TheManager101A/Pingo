"use client";

import { useActionState, useState } from "react";
import { customerSignIn, customerSignUp, trackOrder, type AccState, type TrackState } from "@/app/account/actions";

const field = "w-full rounded-xl border-2 border-line bg-white px-4 py-3 text-[17px] outline-none focus:border-brand";
const btn = "rounded-full bg-orange px-8 py-3 text-lg font-bold text-ink hover:bg-orange-deep disabled:opacity-60";

function Note({ s }: { s: AccState }) {
  if (s.error) return <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{s.error}</p>;
  if (s.ok) return <p role="status" className="rounded-xl bg-green-50 p-3 font-bold text-green-800">{s.ok}</p>;
  return null;
}

export function SignInForm() {
  const [s, a, p] = useActionState<AccState, FormData>(customerSignIn, {});
  return (
    <form action={a} className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-extrabold text-navy">تسجيل الدخول</h2>
      <input name="email" type="email" required dir="ltr" placeholder="الإيميل" autoComplete="username" className={`${field} text-end`} aria-label="الإيميل" />
      <input name="password" type="password" required dir="ltr" placeholder="كلمة السر" autoComplete="current-password" className={`${field} text-end`} aria-label="كلمة السر" />
      <Note s={s} />
      <button disabled={p} className={btn}>دخول</button>
    </form>
  );
}

export function SignUpForm() {
  const [s, a, p] = useActionState<AccState, FormData>(customerSignUp, {});
  return (
    <form action={a} className="flex flex-col gap-4">
      <h2 className="font-display text-2xl font-extrabold text-navy">حساب جديد</h2>
      <input name="name" required placeholder="الاسم الكامل" autoComplete="name" className={field} aria-label="الاسم" />
      <input name="phone" type="tel" required dir="ltr" placeholder="رقم الهاتف" autoComplete="tel" className={`${field} text-end`} aria-label="الهاتف" />
      <input name="email" type="email" required dir="ltr" placeholder="الإيميل" autoComplete="email" className={`${field} text-end`} aria-label="الإيميل" />
      <input name="password" type="password" required minLength={8} dir="ltr" placeholder="كلمة السر (8 أحرف على الأقل)" autoComplete="new-password" className={`${field} text-end`} aria-label="كلمة السر" />
      <Note s={s} />
      <button disabled={p} className={btn}>إنشاء حساب</button>
    </form>
  );
}

export function TrackForm() {
  const [s, a, p] = useActionState<TrackState, FormData>(trackOrder, {});
  return (
    <form action={a} className="mx-auto flex max-w-md flex-col gap-4">
      <input name="number" required inputMode="numeric" dir="ltr" placeholder="رقم الطلب" className={`${field} text-end`} aria-label="رقم الطلب" />
      <input name="phone" type="tel" required dir="ltr" placeholder="رقم الهاتف المستخدم بالطلب" className={`${field} text-end`} aria-label="الهاتف" />
      {s.error && <p role="alert" className="rounded-xl bg-red-50 p-3 font-bold text-red-700">{s.error}</p>}
      {s.result && (
        <div role="status" className="rounded-2xl bg-mist p-4 text-lg">
          <p>الحالة: <strong className="text-navy">{s.result.status}</strong></p>
          <p>الإجمالي: <strong>₪ {s.result.total}</strong></p>
          <p className="text-muted">تاريخ الطلب: <span dir="ltr">{s.result.at}</span></p>
        </div>
      )}
      <button disabled={p} className={btn}>تتبّع</button>
    </form>
  );
}

export function AuthPanel() {
  const [mode, setMode] = useState<"in" | "up">("in");
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-5">
      {mode === "in" ? <SignInForm /> : <SignUpForm />}
      <p className="text-center text-muted">
        {mode === "in" ? "ما عندك حساب؟ " : "عندك حساب؟ "}
        <button type="button" onClick={() => setMode(mode === "in" ? "up" : "in")} className="font-bold text-brand underline hover:text-brand-deep">
          {mode === "in" ? "أنشئ حسابك" : "سجّل دخولك"}
        </button>
      </p>
    </div>
  );
}
