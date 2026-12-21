"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { CATEGORY_THEME, type SceneTheme } from "./scenes";
import { PitchSVG, Snow } from "./scenes";
import { FormulaBackdrop } from "./formula-backdrop";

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

function Football() {
  return (
    <div className="absolute inset-0">
      <PitchSVG vertical className="absolute inset-0 hidden h-full w-full portrait:block" />
      <PitchSVG className="absolute inset-0 h-full w-full portrait:hidden" />
      <div className="absolute inset-0 bg-white/30" />
    </div>
  );
}

function Formula() {
  return (
    <div className="absolute inset-0">
      <FormulaBackdrop />
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-white/30 to-white/55" />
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
export function Backdrop({ theme }: { theme: SceneTheme }) {
  return (<>{theme === "football" && <Football />}{theme === "formula" && <Formula />}{theme === "cotton" && <Winter />}{theme === "urban" && <Urban />}</>);
}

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
