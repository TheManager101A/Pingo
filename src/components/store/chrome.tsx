import Link from "next/link";
import { MENU } from "@/lib/catalog";
import { LangSwitch, T } from "@/lib/i18n";
import { Logo } from "./brand";
import { CartButton } from "./cart";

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

const TikTok = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M16.6 3h-3.2v12.4a2.6 2.6 0 11-2.6-2.6c.3 0 .6 0 .8.1V9.6a5.8 5.8 0 105 5.8V9a7.3 7.3 0 004.2 1.3V7.1A4.3 4.300 0 0116.6 3z" />
  </svg>
);

const FB = "https://www.facebook.com/pinnggoo";
const IG = "https://www.instagram.com/pingo_tshirt";

const iconBtn =
  "flex h-10 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/15 sm:h-11 sm:w-11";

export function Header() {
  return (
    <header className="sticky top-0 z-30 bg-brand shadow-sm">
      <div className="mx-auto flex h-16 max-w-none items-center justify-between gap-2 px-3 sm:h-20 sm:gap-4 sm:px-4 md:px-8 xl:px-14">
        <Logo />
        <nav aria-label="القائمة الرئيسية" className="hidden items-center gap-5 text-[15px] font-semibold text-white min-[1340px]:flex">
          {MENU.map((m) => (
            <Link key={m.href} href={m.href} className="whitespace-nowrap transition hover:opacity-80">
              <T ar={m.label} en={m.en} />
            </Link>
          ))}
        </nav>
        <div className="flex items-center">
          <div className="me-1 hidden items-center text-white 2xl:flex">
            <a href={FB} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className={iconBtn}><Facebook /></a>
            <a href={IG} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className={iconBtn}><Instagram /></a>
            <a href="#" aria-label="TikTok" className={iconBtn}><TikTok /></a>
          </div>
          <div className="me-1 hidden text-sm text-white sm:me-3 sm:block"><LangSwitch /></div>
          <Link href="/search" aria-label="بحث" className={iconBtn}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
          </Link>
          <Link href="/account" aria-label="حسابي" className={iconBtn}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
          </Link>
          <Link href="/wishlist" aria-label="المفضلة" className={`${iconBtn} hidden sm:flex`}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z" /></svg>
          </Link>
          <CartButton className={iconBtn} />
          <details className="group relative min-[1340px]:hidden">
            <summary aria-label="القائمة" className={`${iconBtn} cursor-pointer list-none`}>
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
            </summary>
            <nav className="absolute end-0 top-14 w-64 rounded-2xl bg-white p-3 shadow-xl">
              <div className="mb-1 flex justify-center border-b border-line pb-3 text-sm text-navy sm:hidden"><LangSwitch dark /></div>
              {MENU.map((m) => (
                <Link key={m.href} href={m.href} className="block rounded-xl px-4 py-3 font-semibold text-navy hover:bg-mist">
                  <T ar={m.label} en={m.en} />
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
    <footer className="bg-brand text-white">
      <div className="mx-auto flex max-w-none flex-wrap gap-10 px-4 pb-7 pt-12 md:px-8 xl:px-14">
        <div className="flex min-w-[min(18rem,100%)] flex-[2] flex-col gap-3.5">
          <Logo rounded />
          <p dir="ltr" className="font-display text-xl font-semibold ltr:text-left rtl:text-right">Your Mood.. Your Shirt</p>
          <div className="flex gap-1">
            <a href={FB} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="flex h-10 w-10 items-center justify-center rounded-full bg-navy"><Facebook /></a>
            <a href={IG} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="flex h-10 w-10 items-center justify-center rounded-full bg-navy"><Instagram /></a>
            <a href="#" aria-label="TikTok" className="flex h-10 w-10 items-center justify-center rounded-full bg-navy"><TikTok /></a>
          </div>
        </div>
        <div className={`${col} min-w-[min(10rem,100%)] flex-1`}>
          <span className={title}><T ar="التسوق" en="Shop" /></span>
          {MENU.slice(0, 1).concat(MENU.slice(1, 2), MENU.slice(5)).map((m) => (
            <Link key={m.href} href={m.href}><T ar={m.label} en={m.en} /></Link>
          ))}
        </div>
        <div className={`${col} min-w-40 flex-1`}>
          <span className={title}><T ar="حسابي" en="My account" /></span>
          <Link href="/account"><T ar="تسجيل الدخول" en="Sign in" /></Link>
          <Link href="/wishlist"><T ar="المفضلة" en="Favorites" /></Link>
          <Link href="/track"><T ar="تتبّع طلبيتك" en="Track your order" /></Link>
        </div>
        <div className={`${col} min-w-[min(11rem,100%)] flex-1`}>
          <span className={title}><T ar="السياسات" en="Policies" /></span>
          <Link href="/privacy-policy"><T ar="سياسة الخصوصية" en="Privacy policy" /></Link>
          <Link href="/refund-returns"><T ar="سياسة التبديل والإرجاع" en="Exchange & return policy" /></Link>
        </div>
      </div>
      <div className="mx-auto flex max-w-none flex-wrap items-center justify-between gap-2 border-t border-white/30 px-4 py-4 text-sm text-white md:px-8 xl:px-14">
        <span dir="ltr">© 2026 Pingo</span>
        <span className="font-semibold"><T ar="توصيل لكل المدن · الدفع عند الاستلام" en="Delivery to all cities · Cash on delivery" /></span>
        <span dir="ltr">Designed &amp; built by <a href="https://themanager101.com/ar#top" target="_blank" rel="noopener noreferrer" className="font-extrabold underline decoration-white/60 underline-offset-4 hover:decoration-white">The Manager</a></span>
      </div>
    </footer>
  );
}

export function WhatsAppFab({ number }: { number?: string }) {
  return (
    <a
      href={`https://wa.me/${number}`}
      target="_blank"
      rel="noopener noreferrer"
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
