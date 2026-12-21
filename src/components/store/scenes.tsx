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

/** Side-view Formula-style single seater (fictional livery in the Pingo palette). */
export function F1Car({ body = "#fff", accent = "#f0953a", dark = "#0f3b57", className = "", style }: { body?: string; accent?: string; dark?: string; className?: string; style?: React.CSSProperties }) {
  const wheel = (cx: number, r: number) => (
    <g>
      <circle cx={cx} cy="82" r={r} fill="#0a1f2d" />
      <circle cx={cx} cy="82" r={r - 4} fill="none" stroke={accent} strokeWidth="2.4" />
      <circle cx={cx} cy="82" r={r - 9} fill="#16384f" />
      <g className="sc-wheel">
        <circle cx={cx} cy="82" r={r - 11} fill="#e8eef3" />
        {[0, 60, 120].map((d) => (
          <rect key={d} x={cx - (r - 11)} y="81" width={(r - 11) * 2} height="2.2" fill="#6b8499" transform={`rotate(${d} ${cx} 82)`} />
        ))}
        <circle cx={cx} cy="82" r="3.2" fill={dark} />
      </g>
    </g>
  );
  return (
    <div className={className} style={style}>
      <svg viewBox="0 0 440 124" className="sc-bob relative block w-full overflow-visible" role="presentation">
        <ellipse cx="225" cy="110" rx="205" ry="5" fill="#000" opacity=".28" />
        {/* floor + diffuser */}
        <path d="M44 98l36 6h250l40-4-4-5H96z" fill="#081b29" />
        <path d="M30 104l26-14 28 6v8z" fill={dark} />
        <path d="M34 100l22-10 12 3v7z" fill="#12354c" />
        {/* rear wing: endplate, main planes, DRS flap, pillar */}
        <path d="M22 12h16l6 40h-14z" fill={dark} />
        <path d="M30 18h54l-2 7H29z" fill={accent} />
        <path d="M28 28h58l-2 8H28z" fill={body} />
        <path d="M30 38h50l-1 6H30z" fill={dark} />
        <rect x="58" y="42" width="5" height="20" fill="#0a1f2d" />
        <path d="M46 62l30-4 4 5-30 6z" fill="#0a1f2d" />
        {/* engine cover, airbox / shark fin */}
        <path d="M56 78c4-14 24-22 54-26l36-14c10-4 20-4 26 0l8 12c-24 4-46 12-68 14-18 3-34 10-44 20z" fill={body} />
        <path d="M150 38c10-4 20-4 26 0l6 8c-12 2-24 5-36 8z" fill={dark} />
        <path d="M82 56l60-10 2 4-58 12z" fill={accent} />
        {/* main body + nose */}
        <path d="M124 70c26-8 54-14 82-18 34 4 70 12 124 26l56 10c8 2 14 5 16 8l-8 2-114-4-92-4-54-4z" fill={body} />
        <path d="M206 52c34 4 70 12 124 26l-4 4c-56-12-90-20-120-22z" fill={accent} />
        {/* sidepod */}
        <path d="M128 72c40-6 86-4 122 14l8 8H134z" fill={dark} />
        <path d="M196 76c14-3 28-2 40 4l-2 6c-14-4-28-4-40-2z" fill="#081b29" />
        <text x="146" y="90" fontSize="11" fontWeight="800" fill={body} style={{ fontFamily: "var(--font-baloo), Cairo, sans-serif", letterSpacing: "1px" }}>PINGO</text>
        {/* cockpit, helmet, halo */}
        <path d="M196 54c12-6 30-6 44 0l-6 12h-34z" fill="#081b29" />
        <circle cx="216" cy="50" r="10" fill={accent} />
        <path d="M208 49h18v6h-18z" fill="#0a1f2d" />
        <path d="M212 40h8" stroke={body} strokeWidth="3" strokeLinecap="round" />
        <path d="M190 62c0-22 14-34 32-34 10 0 20 8 30 28" fill="none" stroke={dark} strokeWidth="4.5" strokeLinecap="round" />
        <path d="M252 56l22 12" stroke={dark} strokeWidth="4" strokeLinecap="round" />
        {/* front wing + endplate + pylons */}
        <path d="M372 92l62-4v5l-64 5z" fill={dark} />
        <path d="M378 86l52-3v5l-52 3z" fill={body} />
        <path d="M384 80l40-2v4l-40 2z" fill={accent} />
        <path d="M414 70h12l4 28h-14z" fill={dark} />
        <path d="M388 84l-6 12M402 84l-4 10" stroke="#0a1f2d" strokeWidth="3" />
        {/* suspension */}
        <path d="M330 80l-26-6M330 86l-26 4M126 78l-20-2M126 84l-22 8" stroke="#0a1f2d" strokeWidth="2.6" />
        {/* wheels: rear bigger than front */}
        {wheel(92, 28)}
        {wheel(338, 25)}
        <rect x="30" y="52" width="6" height="8" rx="1" fill={accent} />
      </svg>
    </div>
  );
}

function Car({ delay = 1.5, lane = 0, alt = false }: { delay?: number; lane?: number; alt?: boolean }) {
  return (
    <div className="sc-car" aria-hidden="true" style={{ animationDelay: `${delay}s`, bottom: `calc(var(--lane, 2.6rem) + ${lane}rem)`, zIndex: alt ? 1 : 2 }}>
      <span className="absolute end-full top-1/2 h-[3px] w-44 -translate-y-1/2 bg-gradient-to-l from-white/80 to-transparent" />
      <span className="absolute end-[102%] top-[34%] h-[2px] w-32 bg-gradient-to-l from-white/60 to-transparent" />
      <span className="absolute end-[108%] top-[70%] h-[2px] w-36 bg-gradient-to-l from-orange/80 to-transparent" />
      {alt ? <F1Car body="#f0953a" accent="#fff" dark="#0f3b57" /> : <F1Car />}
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

/** Top-down football pitch with real markings: mown stripes, boxes, arcs, spots, goals with nets, corner flags. */
export function PitchSVG({ animate = false, vertical = false, className = "absolute inset-0 h-full w-full" }: { animate?: boolean; vertical?: boolean; className?: string }) {
  const l = animate ? { className: "sc-line", pathLength: 1 } : {};
  const line = { fill: "none", stroke: "#fff", strokeWidth: 3, strokeOpacity: 0.92, strokeLinejoin: "round", ...l } as const;
  const stripes = Array.from({ length: 11 }, (_, i) => i);
  const id = vertical ? "pv" : "ph";
  return (
    <svg aria-hidden="true" viewBox={vertical ? "0 0 730 1100" : "0 0 1100 730"} preserveAspectRatio="xMidYMid slice" className={className}>
      <defs>
        <radialGradient id={`${id}-vig`} cx="50%" cy="45%" r="78%">
          <stop offset="50%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#03180b" stopOpacity=".55" />
        </radialGradient>
        <radialGradient id={`${id}-light`} cx="50%" cy="0%" r="85%">
          <stop offset="0%" stopColor="#fff" stopOpacity=".38" />
          <stop offset="60%" stopColor="#fff" stopOpacity=".04" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-tex`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency=".9 .12" numOctaves="2" seed="7" result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 .12  0 0 0 0 0  0 0 0 .55 -.12" />
        </filter>
        <pattern id={`${id}-net`} width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M0 0h7M0 0v7" stroke="#fff" strokeOpacity=".55" strokeWidth=".8" />
        </pattern>
      </defs>
      <g transform={vertical ? "translate(730 0) rotate(90)" : undefined}>
        <rect width="1100" height="730" fill="#1c6f31" />
        {stripes.map((i) => (
          <rect key={i} x={i * 100 - 25} y="0" width="100" height="730" fill={i % 2 ? "#2f9a45" : "#25863a"} />
        ))}
        <rect width="1100" height="730" filter={`url(#${id}-tex)`} opacity=".7" />
        {/* touchlines, halfway line, centre circle + spot */}
        <rect x="25" y="25" width="1050" height="680" {...line} />
        <path d="M550 25v680" {...line} />
        <circle cx="550" cy="365" r="91.5" {...line} />
        <circle cx="550" cy="365" r="5" fill="#fff" fillOpacity=".92" />
        {/* penalty areas, six-yard boxes, spots, D arcs */}
        <path d="M25 163.5h165v403H25zM1075 163.5H910v403h165z" {...line} />
        <path d="M25 273.5h55v183H25zM1075 273.5h-55v183h55z" {...line} />
        <circle cx="135" cy="365" r="4.5" fill="#fff" fillOpacity=".92" />
        <circle cx="965" cy="365" r="4.5" fill="#fff" fillOpacity=".92" />
        <path d="M190 291.9A91.5 91.5 0 0 1 190 438.1M910 291.9A91.5 91.5 0 0 0 910 438.1" {...line} />
        {/* corner arcs */}
        <path d="M25 35a10 10 0 0 0 10-10M1065 25a10 10 0 0 0 10 10M25 695a10 10 0 0 1 10 10M1065 705a10 10 0 0 1 10-10" {...line} strokeWidth="2.5" />
        {/* goals with nets */}
        <rect x="3" y="328.5" width="22" height="73" fill={`url(#${id}-net)`} stroke="#fff" strokeWidth="3" />
        <rect x="1075" y="328.5" width="22" height="73" fill={`url(#${id}-net)`} stroke="#fff" strokeWidth="3" />
        {/* corner flags */}
        {[[25, 25], [1075, 25], [25, 705], [1075, 705]].map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <path d={`M${x} ${y}v-14`} stroke="#fff" strokeWidth="2" />
            <path d={`M${x} ${y - 14}l${x < 500 ? 10 : -10} 4l${x < 500 ? -10 : 10} 4z`} fill="#f0953a" />
          </g>
        ))}
      </g>
      <rect width="100%" height="100%" fill={`url(#${id}-light)`} />
      <rect width="100%" height="100%" fill={`url(#${id}-vig)`} />
    </svg>
  );
}

function Pitch({ loop }: { loop: boolean }) {
  return (
    <>
      <PitchSVG animate={!loop} />
      <span className="absolute -top-24 start-0 h-64 w-64 rounded-full bg-white/25 blur-3xl" />
      <span className="absolute -top-24 end-0 h-64 w-64 rounded-full bg-white/25 blur-3xl" />
      <div className="sc-ball" aria-hidden="true">
        <svg viewBox="0 0 40 40" className="h-9 w-9 md:h-11 md:w-11 drop-shadow-[0_6px_4px_rgba(0,0,0,.35)]">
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

export function Snow() {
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
          <div className="absolute inset-x-0 bottom-40 h-14 opacity-50 [background:radial-gradient(circle_at_8px_8px,#cfe3f0_3px,transparent_4px)_0_0/16px_16px]" />
          <div className="sc-boards" />
          <div className="sc-tires" />
          <div className="sc-track" />
          {!loop && <Lights />}
          <Car alt delay={loop ? 1.2 : 2.3} lane={-0.6} />
          <Car delay={loop ? 0 : 1.5} lane={0.4} />
        </>
      )}
      {theme === "football" && (
        <div className="absolute inset-0">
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
      {theme === "football" && <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-l from-black/45 via-black/10 to-transparent" />}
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
      {theme === "formula" && <div className="h-36 md:h-40" />}
      {theme === "football" && <div className="h-6" />}
    </div>
  );
}
