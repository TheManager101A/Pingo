import { Suspense } from "react";
import { T } from "@/lib/i18n";
import { getStoreSettings } from "@/lib/settings";
import { DEFAULT_SOCIAL, Footer, Header, WhatsAppFab } from "./chrome";
import { Toaster } from "./fx";
import { PageBackdrop } from "./page-backdrop";

async function Whats() {
  const { whatsapp } = await getStoreSettings();
  return whatsapp ? <WhatsAppFab url={whatsapp} /> : null;
}

/** Links come from Admin > Settings; until they load (or if empty) the original Facebook/Instagram links show. */
async function Chrome({ part }: { part: "header" | "footer" }) {
  const { social } = await getStoreSettings();
  const s = social.facebook || social.instagram || social.tiktok ? social : DEFAULT_SOCIAL;
  return part === "header" ? <Header social={s} /> : <Footer social={s} />;
}

export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={null}><PageBackdrop /></Suspense>
      <Suspense fallback={<Header />}><Chrome part="header" /></Suspense>
      <main>{children}</main>
      <Suspense fallback={<Footer />}><Chrome part="footer" /></Suspense>
      <Toaster />
      <Suspense fallback={null}><Whats /></Suspense>
    </>
  );
}

export function PageTitle({ children, crumbs }: { children: React.ReactNode; crumbs?: { label: string; en?: string; href?: string }[] }) {
  return (
    <div className="bg-mist">
      <div className="mx-auto max-w-none px-4 py-8 md:px-8 xl:px-14">
        {crumbs && (
          <nav aria-label="مسار التنقل" className="mb-2 flex flex-wrap gap-2 text-sm text-muted">
            {crumbs.map((c, i) => (
              <span key={i} className="flex gap-2">
                {c.href ? <a href={c.href} className="hover:text-brand"><T ar={c.label} en={c.en} /></a> : <span><T ar={c.label} en={c.en} /></span>}
                {i < crumbs.length - 1 && <span>/</span>}
              </span>
            ))}
          </nav>
        )}
        <h1 className="font-display text-4xl font-extrabold text-navy md:text-5xl">{children}</h1>
      </div>
    </div>
  );
}
