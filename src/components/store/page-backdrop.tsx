"use client";

import type { SceneTheme } from "./scenes";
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

/** Fixed Formula background used across the whole storefront (admin has its own layout). */
export function PageBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <FormulaBackdrop />
      <div className="absolute inset-0 bg-gradient-to-b from-white/15 via-white/45 to-white/65" />
    </div>
  );
}
