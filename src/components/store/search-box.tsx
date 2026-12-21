"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { formatPrice } from "@/lib/catalog";

type Hit = { slug: string; name: string; nameEn: string | null; price: number | null; image: string | null };

export function SearchBox() {
  const t = useT();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const id = window.setTimeout(async () => {
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        setHits(r.ok ? await r.json() : []);
        setOpen(true);
      } catch {
        /* aborted or offline */
      }
    }, 220);
    return () => {
      window.clearTimeout(id);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const away = (e: PointerEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, []);

  const show = open && q.trim().length >= 2;
  return (
    <form ref={box} action="/search" className="relative mb-8 flex max-w-xl gap-3">
      <input
        name="q"
        value={q}
        onChange={(e) => { setQ(e.target.value); if (e.target.value.trim().length < 2) setHits([]); }}
        onFocus={() => setOpen(true)}
        autoComplete="off"
        placeholder={t("ابحث عن منتج، فريق أو ماركة", "Search a product, team or brand")}
        autoFocus
        className="w-full rounded-full border-2 border-line px-5 py-3 text-lg outline-none focus:border-brand"
        aria-label={t("بحث", "Search")}
      />
      <button className="btn btn-primary">{t("بحث", "Search")}</button>
      {show && (
        <ul className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl border border-line bg-white shadow-2xl">
          {hits.length === 0 ? (
            <li className="px-5 py-4 text-muted">{t("ما في نتائج", "No suggestions")}</li>
          ) : (
            hits.map((h) => (
              <li key={h.slug}>
                <Link href={`/p/${h.slug}`} className="flex items-center gap-3 px-4 py-2.5 hover:bg-mist">
                  <span className="relative h-14 w-12 shrink-0 overflow-hidden rounded-lg bg-mist">
                    {h.image && <Image src={h.image} alt="" fill sizes="48px" className="object-cover" />}
                  </span>
                  <span className="flex-1 font-bold leading-snug">{t(h.name, h.nameEn)}</span>
                  <span className="font-extrabold text-navy">{formatPrice(h.price)}</span>
                </Link>
              </li>
            ))
          )}
        </ul>
      )}
    </form>
  );
}
