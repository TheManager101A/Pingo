import { Footer, Header, TopBar, WhatsAppFab } from "./chrome";

export function StoreShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopBar />
      <Header />
      <main>{children}</main>
      <Footer />
      <WhatsAppFab />
    </>
  );
}

export function PageTitle({ children, crumbs }: { children: React.ReactNode; crumbs?: { label: string; href?: string }[] }) {
  return (
    <div className="bg-mist">
      <div className="mx-auto max-w-7xl px-4 py-8 md:px-8">
        {crumbs && (
          <nav aria-label="مسار التنقل" className="mb-2 flex flex-wrap gap-2 text-sm text-muted">
            {crumbs.map((c, i) => (
              <span key={i} className="flex gap-2">
                {c.href ? <a href={c.href} className="hover:text-brand">{c.label}</a> : <span>{c.label}</span>}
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
