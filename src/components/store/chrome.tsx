import Link from "next/link";
import { MENU } from "@/lib/store";
import { Logo } from "./brand";

const Facebook = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M14 8h3V4h-3a4 4 0 00-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" />
  </svg>
);
const Instagram = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
  </svg>
);

const iconBtn =
  "flex h-11 w-11 items-center justify-center rounded-full text-white transition hover:bg-white/15";

export function TopBar() {
  return (
    <div className="bg-navy text-sm text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-1.5 md:px-8">
        <div className="flex items-center">
          <a href="#" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center"><Facebook /></a>
          <a href="#" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center"><Instagram /></a>
        </div>
        <span className="hidden font-semibold sm:block">توصيل لكل المدن · الدفع عند الاستلام</span>
        <div className="flex items-center gap-2 font-bold">
          <span className="rounded-full bg-white px-3.5 py-0.5 text-navy">عربي</span>
          <span className="px-2">EN</span>
        </div>
      </div>
    </div>
  );
}

export function Header({ cartCount = 0 }: { cartCount?: number }) {
  return (
    <header className="sticky top-0 z-30 bg-brand shadow-sm">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
        <Logo />
        <nav aria-label="القائمة الرئيسية" className="hidden items-center gap-5 text-[15px] font-semibold text-white xl:flex">
          {MENU.map((m) => (
            <Link key={m.href} href={m.href} className="whitespace-nowrap transition hover:opacity-80">
              {m.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center">
          <button aria-label="بحث" className={iconBtn}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          </button>
          <Link href="/account" aria-label="حسابي" className={iconBtn}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
          </Link>
          <Link href="/wishlist" aria-label="قائمة الأمنيات" className={`${iconBtn} hidden sm:flex`}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z" /></svg>
          </Link>
          <Link href="/cart" aria-label="السلة" className={`${iconBtn} relative`}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 016 0v2" /></svg>
            <span className="absolute start-0.5 top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-orange px-1 text-[11px] font-bold text-ink">
              {cartCount}
            </span>
          </Link>
          <details className="group relative xl:hidden">
            <summary aria-label="القائمة" className={`${iconBtn} cursor-pointer list-none`}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </summary>
            <nav className="absolute end-0 top-14 w-64 rounded-2xl bg-white p-3 shadow-xl">
              {MENU.map((m) => (
                <Link key={m.href} href={m.href} className="block rounded-xl px-4 py-3 font-semibold text-navy hover:bg-mist">
                  {m.label}
                </Link>
              ))}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  const col = "flex flex-col gap-2.5 text-[15px]";
  const title = "text-[17px] font-bold";
  return (
    <footer className="bg-navy text-white">
      <div className="mx-auto flex max-w-7xl flex-wrap gap-10 px-4 pb-7 pt-12 md:px-8">
        <div className="flex min-w-72 flex-[2] flex-col gap-3.5">
          <Logo rounded />
          <p dir="ltr" className="font-display text-xl font-semibold text-right">Your Mood.. Your Shirt</p>
          <div className="flex gap-1">
            <a href="#" aria-label="Facebook" className="flex h-10 w-10 items-center justify-center rounded-full bg-brand"><Facebook /></a>
            <a href="#" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full bg-brand"><Instagram /></a>
          </div>
        </div>
        <div className={`${col} min-w-40 flex-1`}>
          <span className={title}>التسوق</span>
          {MENU.slice(0, 1).concat(MENU.slice(1, 2), MENU.slice(5)).map((m) => (
            <Link key={m.href} href={m.href}>{m.label}</Link>
          ))}
        </div>
        <div className={`${col} min-w-40 flex-1`}>
          <span className={title}>حسابي</span>
          <Link href="/account">تسجيل الدخول</Link>
          <Link href="/wishlist">قائمة الأمنيات</Link>
          <Link href="/track">تتبّع طلبيتك</Link>
        </div>
        <div className={`${col} min-w-44 flex-1`}>
          <span className={title}>السياسات</span>
          <Link href="/privacy-policy">سياسة الخصوصية</Link>
          <Link href="/refund-returns">سياسة التبديل والإرجاع</Link>
        </div>
      </div>
      <div dir="ltr" className="border-t border-white/20 px-4 py-4 text-center text-sm text-mist">© 2026 Pingo</div>
    </footer>
  );
}

export function WhatsAppFab() {
  return (
    <a
      href="#"
      aria-label="تواصل عبر واتساب"
      className="fixed bottom-6 start-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition hover:scale-105"
    >
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 20l1.3-4A8 8 0 118 18.7L4 20z" />
        <path d="M9 9c0 3 3 6 6 6l1.5-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2L9 9z" fill="#fff" stroke="none" />
      </svg>
    </a>
  );
}
