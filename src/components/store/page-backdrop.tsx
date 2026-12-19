"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { CATEGORY_THEME, type SceneTheme } from "./scenes";
import { F1Car, PitchSVG, Snow } from "./scenes";

/** Lets the home hero tell the page background which scene is showing. */
let current: SceneTheme | null = null;
const subs = new Set<() => void>();
export const sceneStore = {
  set(v: SceneTheme | null) {
    if (current === v) return;
    current = v;
    subs.forEach((f) => f());
  },
  subscribe(f: () => void) {
    subs.add(f);
    return () => { subs.delete(f); };
  },
  get: () => current,
};

const NO_BACKDROP = ["/cart", "/checkout", "/account", "/wishlist", "/search", "/track", "/p/", "/admin", "/privacy-policy", "/refund-returns"];

function Runner({ top, dur, delay, scale = 1, flip, tone = "text-navy/30" }: { top: string; dur: number; delay: number; scale?: number; flip?: boolean; tone?: string }) {
  return (
    <div className={`sc-runner ${tone}`} style={{ bottom: top, animationDuration: `${dur}s`, animationDelay: `${delay}s` }}>
      <svg viewBox="0 0 64 100" width={64 * scale} height={100 * scale} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" style={flip ? { scale: "-1 1" } : undefined}>
        <circle cx="34" cy="10" r="7" fill="currentColor" stroke="none" />
        <path d="M32 21L29 48" strokeWidth="9" />
        <g className="sc-pa" strokeWidth="4.5">
          <path d="M31 25L20 35L26 45M33 25L45 31L41 43" />
          <path d="M29 50L44 62L42 84L51 90M29 50L18 68L8 78L2 73" strokeWidth="5.5" />
        </g>
        <g className="sc-pb" strokeWidth="4.5">
          <path d="M31 25L43 33L36 44M33 25L21 31L26 43" />
          <path d="M29 50L20 66L25 86L33 91M29 50L42 63L55 69L60 62" strokeWidth="5.5" />
        </g>
      </svg>
    </div>
  );
}

function Football() {
  return (
    <div className="absolute inset-0">
      <PitchSVG />
      <div className="absolute inset-0 bg-white/30" />
      <Runner top="12%" dur={34} delay={-4} scale={1.5} tone="text-white/80" />
      <Runner top="26%" dur={46} delay={-22} scale={1.1} flip tone="text-orange/80" />
      <Runner top="4%" dur={28} delay={-12} scale={1.9} tone="text-white/80" />
      <Runner top="40%" dur={52} delay={-30} scale={0.9} tone="text-orange/80" />
    </div>
  );
}

function Formula() {
  return (
    <div className="absolute inset-0 bg-gradient-to-b from-[#dcebf5] via-[#cfe3f0] to-[#b9d3e5]">
      <div className="absolute inset-x-0 bottom-36 h-14 opacity-50 [background:radial-gradient(circle_at_8px_8px,#2a7aab_3px,transparent_4px)_0_0/16px_16px]" />
      <div className="sc-tires opacity-70" style={{ bottom: "7.2rem" }} />
      <div className="sc-track opacity-55" />
      <div className="sc-loop">
        <div className="sc-car" style={{ ["--lane" as string]: "2.8rem", animationDuration: "11s", opacity: 0.85 }}>
          <F1Car />
        </div>
        <div className="sc-car" style={{ ["--lane" as string]: "1.6rem", animationDuration: "13s", animationDelay: "-5s", opacity: 0.85 }}>
          <F1Car body="#f0953a" accent="#fff" />
        </div>
      </div>
    </div>
  );
}

function Winter() {
  return <div className="absolute inset-0 bg-gradient-to-b from-mist via-sky to-mist"><Snow /></div>;
}

function Urban() {
  return <div className="sc-stripes absolute inset-0 opacity-[.16]" />;
}

/** Fixed, decorative page background that follows the section the visitor is in. */
export function PageBackdrop() {
  const path = usePathname();
  const hero = useSyncExternalStore(sceneStore.subscribe, sceneStore.get, () => null);
  if (NO_BACKDROP.some((x) => path.startsWith(x))) return null;
  let theme: SceneTheme | null = null;
  if (path === "/") theme = hero === "cotton" || hero === "formula" ? hero : "football";
  else if (path.startsWith("/c/")) theme = CATEGORY_THEME[path.slice(3).replace(/\/$/, "")] ?? "football";
  else if (path.startsWith("/shop")) theme = "football";
  if (!theme) return null;
  return (
    <div aria-hidden="true" key={theme} className="sc-page sc-loop pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {theme === "football" && <Football />}
      {theme === "formula" && <Formula />}
      {theme === "cotton" && <Winter />}
      {theme === "urban" && <Urban />}
    </div>
  );
}
