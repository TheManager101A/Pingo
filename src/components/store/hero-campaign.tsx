"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import type { HeroCampaign } from "@/lib/hero";

const ROTATE_MS = 7500;

function Words({ text, base }: { text: string; base: number }) {
  return (
    <>
      {text.split(/\s+/).map((w, i) => (
        <span key={i} className="inline-block overflow-hidden align-bottom">
          <span className="hc-word inline-block" style={{ animationDelay: `${base + i * 90}ms` }}>{w}&nbsp;</span>
        </span>
      ))}
    </>
  );
}

/** Premium campaign hero driven entirely by database content (managed in Admin > Hero campaigns). */
export function HeroCampaigns({ campaigns }: { campaigns: HeroCampaign[] }) {
  const t = useT();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const n = campaigns.length;

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || n < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setI((x) => (x + 1) % n), ROTATE_MS);
    return () => clearTimeout(id);
  }, [i, paused, visible, n]);

  // Light desktop parallax: pointer position feeds two CSS variables, no re-render.
  const onMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--px", String(((e.clientX - r.left) / r.width - 0.5).toFixed(3)));
    e.currentTarget.style.setProperty("--py", String(((e.clientY - r.top) / r.height - 0.5).toFixed(3)));
  }, []);

  if (!n) return null;
  return (
    <section aria-roledescription="carousel" aria-label={t("حملات PINGO", "PINGO campaigns")} className="mx-auto max-w-none px-4 pt-6 md:px-8 md:pt-8 xl:px-14">
      <div
        ref={root}
        onPointerMove={onMove}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={(e) => { setPaused(false); e.currentTarget.style.setProperty("--px", "0"); e.currentTarget.style.setProperty("--py", "0"); }}
        className="hc-root relative aspect-square overflow-hidden rounded-[28px] bg-navy sm:aspect-[16/10] md:aspect-[2.05/1] md:rounded-[36px]"
      >
        {campaigns.map((c, k) => {
          const active = k === i;
          const title = t(c.title ?? "", c.titleEn ?? c.title ?? "");
          const subtitle = t(c.subtitle ?? "", c.subtitleEn ?? c.subtitle ?? "");
          const desc = t(c.description ?? "", c.descriptionEn ?? c.description ?? "");
          const hasText = !!(title || subtitle || desc || c.cta1 || c.cta2);
          return (
            <div key={c.id} aria-hidden={!active} className={`hc-slide absolute inset-0 ${active ? "is-active" : ""}`} {...(!active ? { inert: true } : {})}>
              <div className="hc-clip absolute inset-0">
                <div className="hc-par absolute -inset-3">
                  <div className="hc-zoom absolute inset-0">
                    {c.imageMobile ? (
                      <Image src={c.imageMobile} alt={title} fill priority={k === 0} sizes="100vw" className="object-cover sm:hidden" />
                    ) : (
                      <>
                        <Image src={c.image} alt="" aria-hidden="true" fill sizes="100vw" className="scale-125 object-cover opacity-70 blur-2xl sm:hidden" />
                        <div className="absolute inset-x-3 top-6 aspect-[2.05/1] overflow-hidden rounded-2xl sm:hidden">
                          <Image src={c.image} alt={title || t("حملة PINGO", "PINGO campaign")} fill priority={k === 0} sizes="100vw" className="object-cover" />
                        </div>
                      </>
                    )}
                    <Image src={c.image} alt={c.imageMobile ? title || t("حملة PINGO", "PINGO campaign") : ""} fill priority={k === 0} sizes="(min-width:1280px) 1400px, 100vw" className="object-cover max-sm:hidden" />
                  </div>
                </div>
              </div>
              <div className="hc-sheen pointer-events-none absolute inset-0" />
              {hasText && (
                <>
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex flex-col gap-3 p-5 pb-14 text-white md:max-w-[46%] md:p-10 md:pb-16">
                    {subtitle && <p className="hc-fade text-sm font-bold uppercase tracking-[.18em] text-orange md:text-base" style={{ animationDelay: "450ms" }}>{subtitle}</p>}
                    {title && <h2 className="font-display text-4xl font-extrabold leading-[1.05] md:text-6xl"><Words text={title} base={600} /></h2>}
                    {desc && <p className="hc-fade max-w-xl text-base leading-7 text-white/90 md:text-lg" style={{ animationDelay: "1000ms" }}>{desc}</p>}
                    {(c.cta1 || c.cta2) && (
                      <div className="mt-2 flex flex-wrap gap-3">
                        {c.cta1 && <Link href={c.cta1.url} className="hc-cta btn btn-lg max-md:!px-5 max-md:!py-2.5 max-md:!text-base bg-orange font-bold text-ink hover:bg-white" style={{ animationDelay: "1250ms" }}>{t(c.cta1.text ?? "", c.cta1.textEn ?? c.cta1.text ?? "")}</Link>}
                        {c.cta2 && <Link href={c.cta2.url} className="hc-cta btn btn-lg max-md:!px-5 max-md:!py-2.5 max-md:!text-base border-2 border-white bg-transparent font-bold text-white hover:bg-white hover:text-navy" style={{ animationDelay: "1400ms" }}>{t(c.cta2.text ?? "", c.cta2.textEn ?? c.cta2.text ?? "")}</Link>}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          );
        })}

        {/* CTA row for image-only campaigns (the picture already carries its own text) */}
        {campaigns[i] && !(campaigns[i].title || campaigns[i].subtitle || campaigns[i].description) && (campaigns[i].cta1 || campaigns[i].cta2) && (
          <div key={campaigns[i].id} className="absolute inset-x-0 bottom-0 flex flex-wrap gap-3 bg-gradient-to-t from-navy/70 to-transparent p-5 pb-14 md:p-10 md:pb-14">
            {campaigns[i].cta1 && <Link href={campaigns[i].cta1!.url} className="hc-cta btn btn-lg max-md:!px-5 max-md:!py-2.5 max-md:!text-base bg-orange font-bold text-ink hover:bg-white" style={{ animationDelay: "900ms" }}>{t(campaigns[i].cta1!.text ?? "", campaigns[i].cta1!.textEn ?? campaigns[i].cta1!.text ?? "")}</Link>}
            {campaigns[i].cta2 && <Link href={campaigns[i].cta2!.url} className="hc-cta btn btn-lg max-md:!px-5 max-md:!py-2.5 max-md:!text-base border-2 border-white bg-transparent font-bold text-white hover:bg-white hover:text-navy" style={{ animationDelay: "1050ms" }}>{t(campaigns[i].cta2!.text ?? "", campaigns[i].cta2!.textEn ?? campaigns[i].cta2!.text ?? "")}</Link>}
          </div>
        )}

        {n > 1 && (
          <div className="absolute bottom-4 end-5 z-10 flex items-center gap-2 md:bottom-6 md:end-8">
            {campaigns.map((c, k) => (
              <button key={c.id} aria-label={`${t("حملة", "Campaign")} ${k + 1}`} aria-current={k === i} onClick={() => setI(k)} className="group relative h-2.5 overflow-hidden rounded-full bg-white/40 transition-all" style={{ width: k === i ? 34 : 10 }}>
                {k === i && <span key={`${i}-${paused}`} className={`hc-progress absolute inset-0 origin-[inline-start] bg-white ${paused ? "is-paused" : ""}`} style={{ animationDuration: `${ROTATE_MS}ms` }} />}
              </button>
            ))}
          </div>
        )}

        <button
          aria-label={t("انزل للأسفل", "Scroll down")}
          onClick={() => root.current?.parentElement?.nextElementSibling?.scrollIntoView({ behavior: "smooth" })}
          className="absolute bottom-3 start-1/2 z-10 hidden -translate-x-1/2 md:block"
        >
          <span className="relative block h-9 w-[22px] rounded-full border-2 border-white/80">
            <span className="hc-scroll absolute start-1/2 top-1.5 h-2 w-1 -translate-x-1/2 rounded-full bg-white" />
          </span>
        </button>
      </div>
    </section>
  );
}
