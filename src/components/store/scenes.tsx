import { T } from "@/lib/i18n";

export type SceneTheme = "formula" | "football" | "cotton" | "urban";

/** Which animated backdrop each category page uses. */
export const CATEGORY_THEME: Record<string, SceneTheme> = {
  "formula-tshirts": "formula",
  "player-version": "football",
  "training-kits": "football",
  "tshirts-2026-27": "football",
  "cotton-tshirts": "cotton",
  trendy: "urban",
};

function Car() {
  return (
    <div className="sc-car" aria-hidden="true">
      <span className="absolute end-full top-1/2 h-[3px] w-40 -translate-y-1/2 bg-gradient-to-l from-white/80 to-transparent" />
      <span className="absolute end-[105%] top-[30%] h-[2px] w-28 bg-gradient-to-l from-white/60 to-transparent" />
      <span className="absolute end-[110%] top-[72%] h-[2px] w-32 bg-gradient-to-l from-orange/80 to-transparent" />
      <svg viewBox="0 0 240 70" className="relative w-full drop-shadow-[0_10px_8px_rgba(0,0,0,.35)]">
        {/* rear wing */}
        <path d="M6 12h30l-3 10H8z" fill="#fff" />
        <rect x="14" y="20" width="5" height="22" fill="#0f3b57" />
        {/* body */}
        <path d="M20 44c30-16 70-24 118-20 30 2 56 8 82 20 4 2 6 5 4 8l-10 2H24z" fill="#fff" />
        <path d="M60 36c40-10 90-12 150 6l-6 4c-50-14-96-12-140-2z" fill="#f0953a" />
        <path d="M112 26c10-9 22-12 34-10l8 10z" fill="#0f3b57" />
        <circle cx="132" cy="22" r="6" fill="#f0953a" />
        {/* front wing */}
        <path d="M200 52h36l-2 6h-38z" fill="#0f3b57" />
        <path d="M206 48h26l-1 4h-26z" fill="#fff" />
        {/* wheels */}
        {[58, 190].map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy="52" r="15" fill="#0b2536" />
            <g className="sc-wheel">
              <circle cx={cx} cy="52" r="8.5" fill="#fff" />
              <path d={`M${cx - 8} 52h16M${cx} 44v16`} stroke="#0f3b57" strokeWidth="3" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

function Lights() {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 30" className="absolute end-6 top-5 h-8 w-32 md:end-12 md:top-8 md:h-10 md:w-40">
      <rect width="120" height="30" rx="15" fill="#082436" opacity=".85" />
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={16 + i * 22} cy="15" r="8" className="sc-light" style={{ ["--i" as string]: i }} />
      ))}
    </svg>
  );
}

function Pitch({ loop }: { loop: boolean }) {
  const p = { className: "sc-line", pathLength: 1, fill: "none", stroke: "#fff", strokeWidth: 3, strokeOpacity: 0.55 } as const;
  return (
    <>
      <svg aria-hidden="true" viewBox="0 0 1200 500" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <rect x="40" y="30" width="1120" height="440" rx="6" {...p} />
        <path d="M600 30v440" {...p} />
        <circle cx="600" cy="250" r="80" {...p} />
        <path d="M40 140h150v220H40zM1160 140h-150v220h150z" {...p} />
        <path d="M40 195h60v110H40zM1160 195h-60v110h60z" {...p} />
        <circle cx="600" cy="250" r="4" fill="#fff" fillOpacity=".7" />
      </svg>
      <span className="absolute -top-24 start-0 h-64 w-64 rounded-full bg-white/25 blur-3xl" />
      <span className="absolute -top-24 end-0 h-64 w-64 rounded-full bg-white/25 blur-3xl" />
      <div className="sc-ball" aria-hidden="true" data-loop={loop || undefined}>
        <svg viewBox="0 0 40 40" className="h-9 w-9 md:h-11 md:w-11 drop-shadow-[0_6px_4px_rgba(0,0,0,.3)]">
          <g className="sc-wheel" style={{ animationDuration: ".7s" }}>
            <circle cx="20" cy="20" r="18" fill="#fff" stroke="#0f3b57" strokeWidth="2" />
            <path d="M20 11l7 5-3 8h-8l-3-8z" fill="#0f3b57" />
            <path d="M20 11V4M27 16l7-3M24 24l4 7M16 24l-4 7M13 16l-7-3" stroke="#0f3b57" strokeWidth="2" />
          </g>
        </svg>
      </div>
    </>
  );
}

const FLAKES = Array.from({ length: 26 }, (_, i) => ({
  left: (i * 37) % 100,
  size: 4 + ((i * 7) % 7),
  dur: 7 + ((i * 5) % 8),
  delay: -((i * 3) % 11),
  dx: ((i % 2 ? 1 : -1) * (14 + ((i * 11) % 30))),
}));

function Snow() {
  return (
    <>
      <span className="sc-cloud -top-10 start-[6%] h-40 w-72" />
      <span className="sc-cloud top-4 end-[8%] h-32 w-80" style={{ animationDelay: "-5s" }} />
      {FLAKES.map((f, i) => (
        <span
          key={i}
          className="sc-flake"
          style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, ["--dx" as string]: `${f.dx}px` }}
        />
      ))}
      <span className="absolute inset-x-0 bottom-0 h-10 rounded-t-[50%] bg-white/90" />
    </>
  );
}

/**
 * Animated, purely decorative backdrop. `loop` makes the one-shot hero animation repeat
 * (used in category headers); motion is switched off for people who prefer reduced motion.
 */
export function SceneBackdrop({ theme, loop = false }: { theme: SceneTheme; loop?: boolean }) {
  const base = "absolute inset-0 overflow-hidden";
  return (
    <div aria-hidden="true" className={`${base} ${loop ? "sc-loop" : ""}`}>
      {theme === "formula" && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-navy via-brand-deep to-brand" />
          <div className="absolute inset-x-0 bottom-24 h-14 opacity-50 [background:radial-gradient(circle_at_8px_8px,#cfe3f0_3px,transparent_4px)_0_0/16px_16px]" />
          <div className="sc-track" />
          {!loop && <Lights />}
          <Car />
        </>
      )}
      {theme === "football" && (
        <div className="sc-pitch absolute inset-0">
          <Pitch loop={loop} />
        </div>
      )}
      {theme === "cotton" && (
        <>
          <div className="absolute inset-0 bg-gradient-to-b from-mist via-sky to-mist" />
          <Snow />
        </>
      )}
      {theme === "urban" && (
        <>
          <div className="sc-stripes absolute inset-0" />
          <span className="absolute -bottom-10 end-10 h-44 w-44 rounded-full bg-orange/90" />
          <span className="absolute start-16 top-6 h-4 w-24 rounded-full bg-white/80" />
          <span className="absolute bottom-6 start-1/3 h-3 w-14 rounded-full bg-sky" />
        </>
      )}
    </div>
  );
}

/** Category page header: animated backdrop that matches the section, with breadcrumbs and title on top. */
export function SceneHeader({
  theme, crumbs, children,
}: {
  theme: SceneTheme;
  crumbs: { label: string; en?: string; href?: string }[];
  children: React.ReactNode;
}) {
  const light = theme === "cotton";
  return (
    <div className="relative isolate overflow-hidden">
      <SceneBackdrop theme={theme} loop />
      {theme === "football" && <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-l from-navy/45 via-navy/10 to-transparent" />}
      <div className={`relative mx-auto max-w-none px-4 py-10 md:px-8 md:py-14 xl:px-14 ${light ? "text-navy" : "text-white"}`}>
        <nav aria-label="مسار التنقل" className={`mb-2 flex flex-wrap gap-2 text-sm ${light ? "text-navy/70" : "text-white/80"}`}>
          {crumbs.map((c, i) => (
            <span key={i} className="flex gap-2">
              {c.href ? <a href={c.href} className="hover:underline"><T ar={c.label} en={c.en} /></a> : <span><T ar={c.label} en={c.en} /></span>}
              {i < crumbs.length - 1 && <span>/</span>}
            </span>
          ))}
        </nav>
        <h1 className="sc-in font-display text-4xl font-extrabold md:text-6xl">{children}</h1>
        <span className="mt-4 block h-2.5 w-28 rounded-full bg-orange" />
      </div>
      {theme === "formula" && <div className="h-28 md:h-32" />}
      {theme === "football" && <div className="h-6" />}
    </div>
  );
}
