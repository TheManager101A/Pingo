"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { T } from "@/lib/i18n";
import { SceneBackdrop, type SceneTheme } from "./scenes";
import { sceneStore } from "./page-backdrop";

export type StageItem = { key: string; name: string; nameEn?: string | null; image: string; href: string; price?: number | null };
export type StageScene = {
  key: SceneTheme;
  tab: string; tabEn: string;
  title: string; titleEn: string;
  text: string; textEn: string;
  href: string;
  items: StageItem[];
};

const ROTATE_MS = 10000;
const MOTION: Record<string, string> = { formula: "sc-race", football: "sc-kick", cotton: "sc-hang" };
const FIRST_DELAY: Record<string, number> = { formula: 2.0, football: 1.5, cotton: 0.5 };

export function HeroStage({ scenes }: { scenes: StageScene[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(true);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible || scenes.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setI((n) => (n + 1) % scenes.length), ROTATE_MS);
    return () => window.clearTimeout(id);
  }, [i, paused, visible, scenes.length]);

  const s = scenes[i];
  useEffect(() => {
    sceneStore.set(scenes[i].key);
  }, [i, scenes]);
  useEffect(() => () => sceneStore.set(null), []);
  const light = s.key === "cotton";
  const tone = light ? "text-navy" : "text-white";
  const first = FIRST_DELAY[s.key] ?? 0.5;

  return (
    <section ref={root} className="mx-auto max-w-none px-4 pt-6 md:px-8 md:pt-8 xl:px-14">
      <div
        className="relative isolate overflow-hidden rounded-[28px] md:rounded-[36px]"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <div key={s.key} className={`relative flex min-h-[40rem] flex-col gap-6 p-5 md:min-h-[33rem] md:flex-row md:items-center md:gap-10 md:p-12 ${s.key === "formula" ? "pb-48 md:pb-48" : "pb-32 md:pb-32"} ${MOTION[s.key]} ${tone}`}>
          <SceneBackdrop theme={s.key} />

          <div className="relative z-10 flex flex-1 flex-col items-start gap-4 md:max-w-[26rem]">
            <span className={`sc-in rounded-full px-4 py-1.5 text-sm font-bold ${light ? "bg-navy text-white" : "bg-white text-navy"}`}>
              Your Mood.. Your Shirt
            </span>
            <h1 className="sc-in font-display text-5xl font-extrabold leading-[1.05] md:text-6xl" style={{ animationDelay: ".1s" }}>
              <T ar={s.title} en={s.titleEn} />
            </h1>
            <span className="sc-in block h-2.5 w-32 rounded-full bg-orange" style={{ animationDelay: ".2s" }} />
            <p className="sc-in max-w-md text-lg leading-8 md:text-xl" style={{ animationDelay: ".3s" }}>
              <T ar={s.text} en={s.textEn} />
            </p>
            <div className="sc-in flex flex-wrap gap-3" style={{ animationDelay: ".45s" }}>
              <Link href={s.href} className="btn btn-primary btn-lg"><T ar="تسوق الان" en="Shop now" /></Link>
              <Link href="/shop" className={`btn btn-lg ${light ? "btn-dark" : "btn-light"}`}><T ar="كل المنتجات" en="All products" /></Link>
            </div>
          </div>

          <div dir="ltr" className="relative z-10 grid flex-[1.4] grid-cols-4 items-start gap-2 md:gap-5">
            {s.items.slice(0, 4).map((p, n) => (
              <Link
                key={p.key}
                href={p.href}
                className="sc-card group block"
                style={{ animationDelay: `${first + n * 0.75}s` }}
              >
                <div className={s.key === "cotton" ? "sc-sway" : ""} style={{ ["--d" as string]: `${-n * 1.1}s` }}>
                  {s.key === "cotton" && <span className="mx-auto mb-1 block h-6 w-0.5 bg-navy/60" />}
                  <div className="rounded-xl bg-white/95 p-1 shadow-xl transition group-hover:-translate-y-1 md:rounded-2xl md:p-1.5">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-lg bg-mist md:rounded-xl">
                      <Image src={p.image} alt={p.name} fill sizes="(min-width:768px) 14vw, 22vw" className="object-cover" />
                    </div>
                    <p className="mt-1 line-clamp-2 px-0.5 text-center text-[11px] leading-tight font-bold text-navy md:text-sm">
                      <T ar={p.name} en={p.nameEn} />
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-2 px-3 md:bottom-4">
          {scenes.map((sc, n) => (
            <button
              key={sc.key}
              type="button"
              aria-pressed={n === i}
              onClick={() => setI(n)}
              className={`relative overflow-hidden rounded-full px-4 py-1.5 text-sm font-bold transition ${n === i ? "bg-white text-navy shadow" : "bg-navy/60 text-white hover:bg-navy/80"}`}
            >
              <T ar={sc.tab} en={sc.tabEn} />
              {n === i && !paused && visible && (
                <span key={`${i}-p`} className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-orange" style={{ animation: `sc-progress ${ROTATE_MS}ms linear forwards` }} />
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
