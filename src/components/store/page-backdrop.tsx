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

type Kit = { jersey: string; trim: string; shorts: string; socks: string };
const KITS: Record<string, Kit> = {
  white: { jersey: "#fff", trim: "#f0953a", shorts: "#0f3b57", socks: "#fff" },
  orange: { jersey: "#f0953a", trim: "#fff", shorts: "#fff", socks: "#f0953a" },
};
const SKIN = "#d9a273";
const SKIN_FAR = "#b8825a";

function Limb({ d, w, c }: { d: string; w: number; c: string }) {
  return <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
}

/** One running pose of a footballer (side view, facing right). `far*` limbs are drawn darker behind the body. */
function Pose({ kit, cls, legs, arms }: { kit: Kit; cls: string; legs: [string, string, string, string]; arms: [string, string] }) {
  const [farLeg, farFoot, nearLeg, nearFoot] = legs;
  const [farArm, nearArm] = arms;
  return (
    <g className={cls}>
      {/* far arm + far leg */}
      <Limb d={farArm} w={7} c={SKIN_FAR} />
      <Limb d={farLeg} w={11} c={kit.socks} />
      <Limb d={farFoot} w={8} c="#0a1f2d" />
      {/* torso: jersey, trim stripe, shorts */}
      <path d="M48 42q12-6 26-2l-4 58H49z" fill={kit.jersey} stroke={kit.jersey} strokeWidth="4" strokeLinejoin="round" />
      <path d="M48 62h24l-.6 8H47.4z" fill={kit.trim} opacity=".95" />
      <path d="M49 98h22l5 24H46z" fill={kit.shorts} stroke={kit.shorts} strokeWidth="3" strokeLinejoin="round" />
      <path d="M72 46l6 6" stroke={kit.trim} strokeWidth="3" strokeLinecap="round" />
      {/* near leg (thigh skin under shorts, sock, boot) */}
      <Limb d={nearLeg} w={14} c={SKIN} />
      <Limb d={nearFoot} w={8} c="#0a1f2d" />
      {/* head */}
      <path d="M62 34l-1 10" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
      <ellipse cx="66" cy="24" rx="11" ry="12.5" fill={SKIN} />
      <path d="M54 22c0-12 20-15 24-3-4-3-10-4-16-2-3 1-6 3-8 5z" fill="#2a1a12" />
      <circle cx="73" cy="24" r="1.4" fill="#2a1a12" />
      <path d="M76 28q2 1 4 0" stroke="#a5683f" strokeWidth="1.6" fill="none" strokeLinecap="round" />
      {/* near arm */}
      <Limb d={nearArm} w={6.5} c={SKIN} />
    </g>
  );
}

function Runner({ top, dur, delay, scale = 1, flip, team = "white" }: { top: string; dur: number; delay: number; scale?: number; flip?: boolean; team?: "white" | "orange" }) {
  const kit = KITS[team];
  return (
    <div className="sc-runner" style={{ bottom: top, animationDuration: `${dur}s`, animationDelay: `${delay}s` }}>
      <svg viewBox="0 0 120 190" width={120 * scale * 0.8} height={190 * scale * 0.8} className="overflow-visible drop-shadow-[0_6px_5px_rgba(0,0,0,.3)]" style={flip ? { scale: "-1 1" } : undefined}>
        <ellipse cx="62" cy="176" rx="34" ry="5" fill="#000" opacity=".25" />
        <Pose
          kit={kit}
          cls="sc-pa"
          legs={["M56 108L40 134L24 152", "M24 152L14 146", "M62 108L84 128L82 160", "M82 160L97 168"]}
          arms={["M58 50L40 64L32 80", "M70 50L90 66L100 52"]}
        />
        <Pose
          kit={kit}
          cls="sc-pb"
          legs={["M62 108L84 128L100 138", "M100 138L110 130", "M56 108L50 136L54 166", "M54 166L68 172"]}
          arms={["M70 50L90 66L100 52", "M58 50L40 64L32 80"]}
        />
      </svg>
    </div>
  );
}

function Football() {
  return (
    <div className="absolute inset-0">
      <PitchSVG />
      <div className="absolute inset-0 bg-white/25" />
      <Runner top="12%" dur={34} delay={-4} scale={1.5} team="white" />
      <Runner top="26%" dur={46} delay={-22} scale={1.1} flip team="orange" />
      <Runner top="4%" dur={28} delay={-12} scale={1.9} team="white" />
      <Runner top="40%" dur={52} delay={-30} scale={0.9} team="orange" />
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
