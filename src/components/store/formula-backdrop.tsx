"use client";

import { useEffect, useRef } from "react";

/**
 * Chase-cam Formula backdrop: a real one-point perspective (screen y = HORIZON + FOCAL / z) with a track,
 * moving curbs and lane dashes, rear-view F1 cars that reel in and are overtaken, and a "PINGO" gantry that passes overhead.
 * Drawn by one requestAnimationFrame loop that pauses when hidden and is static for reduced motion.
 */
const VX = 720, HY = 400, F = 500; // vanishing point + focal length in the 1440x900 viewBox
const HALF = 900; // track half-width (world units)
const px = (X: number, z: number) => 720 + X / z;
const py = (z: number) => HY + F / z;
const quad = (x1: number, x2: number, za: number, zb: number) =>
  `${px(x1, za)},${py(za)} ${px(x2, za)},${py(za)} ${px(x2, zb)},${py(zb)} ${px(x1, zb)},${py(zb)}`;

const CARS = [
  { X: -330, body: "#ffffff", accent: "#f0953a", z0: 24, period: 9.5, phase: 0 },
  { X: 300, body: "#f0953a", accent: "#ffffff", z0: 30, period: 12, phase: 5.2 },
  { X: -20, body: "#2a7aab", accent: "#ffffff", z0: 34, period: 15, phase: 9 },
];

function RearCar({ body, accent }: { body: string; accent: string }) {
  return (
    <g>
      <rect x="14" y="40" width="46" height="58" rx="9" fill="#08202f" />
      <rect x="140" y="40" width="46" height="58" rx="9" fill="#08202f" />
      <rect x="20" y="62" width="34" height="5" fill={accent} opacity=".95" />
      <rect x="146" y="62" width="34" height="5" fill={accent} opacity=".95" />
      <rect x="18" y="46" width="8" height="46" rx="4" fill="#fff" opacity=".12" />
      <path d="M56 54 88 46h24l32 8v30H56z" fill={body} stroke="#0f3b57" strokeWidth="1.5" />
      <path d="M92 20h16l7 40H85z" fill={body} stroke="#0f3b57" strokeWidth="1.5" />
      <path d="M86 26a14 8 0 0 1 28 0" fill="none" stroke="#0f3b57" strokeWidth="4" strokeLinecap="round" />
      <rect x="34" y="8" width="132" height="14" rx="3" fill={body} stroke="#0f3b57" strokeWidth="1.5" />
      <rect x="34" y="14" width="132" height="2.4" fill="#0f3b57" opacity=".55" />
      <rect x="30" y="2" width="6" height="30" rx="2" fill={accent} />
      <rect x="164" y="2" width="6" height="30" rx="2" fill={accent} />
      <path d="M66 84h68l10 14H56z" fill="#0f3b57" />
      <rect x="93" y="76" width="14" height="8" rx="2" fill="#ff3b30" />
      <rect x="86" y="72" width="28" height="16" rx="8" fill="#ff3b30" opacity=".28" />
    </g>
  );
}

export function FormulaBackdrop() {
  const svg = useRef<SVGSVGElement>(null);
  const curbs = useRef<SVGPolygonElement[]>([]);
  const dashes = useRef<SVGPolygonElement[]>([]);
  const cars = useRef<(SVGGElement | null)[]>([]);
  const gantry = useRef<SVGGElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, visible = true, last = 0, time = 3;
    const L = 1.0; // curb block length in z units
    const frame = (t: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0;
      last = t;
      time += reduce ? 0 : dt;
      const off = (time * 2.2) % (2 * L);
      curbs.current.forEach((el, i) => {
        const side = i % 2 ? 1 : -1;
        const k = Math.floor(i / 2);
        const zn = Math.max(0.55, k * L - off + 0.55);
        const zf = k * L - off + 0.55 + L;
        if (zf < 0.56) { el.setAttribute("points", ""); return; }
        const ordinal = Math.round((k * L - off + 2 * L * 100) / L);
        el.setAttribute("points", side < 0 ? quad(-HALF - 150, -HALF, zn, zf) : quad(HALF, HALF + 150, zn, zf));
        el.setAttribute("fill", (ordinal + 1000) % 2 ? "#f0953a" : "#ffffff");
      });
      dashes.current.forEach((el, k) => {
        const base = k * 1.6 - ((time * 2.2) % 1.6) + 0.55;
        const zn = Math.max(0.55, base), zf = base + 0.7;
        if (zf < 0.56) { el.setAttribute("points", ""); return; }
        el.setAttribute("points", quad(-14, 14, zn, zf));
      });
      CARS.forEach((c, i) => {
        const g = cars.current[i];
        if (!g) return;
        const p = (((time + c.phase) % c.period) + c.period) % c.period / c.period; // 0..1
        const z = c.z0 * Math.exp(-p * Math.log(c.z0 / 0.62));
        const s = 2.5 / z;
        const op = Math.min(1, (c.z0 - z) / 6);
        g.setAttribute("transform", `translate(${px(c.X, z) - 100 * s} ${py(z) - 98 * s}) scale(${s})`);
        g.setAttribute("opacity", String(op));
      });
      if (gantry.current) {
        const period = 14;
        const p = (((time + 3) % period) / period);
        const z = 40 * Math.exp(-p * Math.log(40 / 0.45));
        const s = 1 / z;
        const y1 = HY + (F - 640) / z, y2 = HY + (F - 520) / z, yg = py(z);
        const xl = px(-HALF - 120, z), xr = px(HALF + 120, z);
        gantry.current.setAttribute("opacity", String(Math.min(1, (40 - z) / 8)));
        const beam = gantry.current.querySelector("polygon.beam");
        const pl = gantry.current.querySelector("rect.pl");
        const pr = gantry.current.querySelector("rect.pr");
        const tx = gantry.current.querySelector("text");
        beam?.setAttribute("points", `${xl},${y1} ${xr},${y1} ${xr},${y2} ${xl},${y2}`);
        const pw = 70 * s;
        pl?.setAttribute("x", String(xl)); pl?.setAttribute("y", String(y1)); pl?.setAttribute("width", String(pw)); pl?.setAttribute("height", String(Math.max(0, yg - y1)));
        pr?.setAttribute("x", String(xr - pw)); pr?.setAttribute("y", String(y1)); pr?.setAttribute("width", String(pw)); pr?.setAttribute("height", String(Math.max(0, yg - y1)));
        if (tx) {
          tx.setAttribute("x", "720");
          tx.setAttribute("y", String((y1 + y2) / 2 + 22 * s));
          tx.setAttribute("font-size", String(Math.max(1, 70 * s)));
        }
      }
    };
    const loop = (t: number) => {
      frame(t);
      if (visible && !reduce && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
    frame(0);
    if (!reduce) kick();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !reduce) kick(); });
    if (svg.current) io.observe(svg.current);
    const vis = () => { if (!document.hidden && !reduce) kick(); };
    document.addEventListener("visibilitychange", vis);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, []);

  const crowd = Array.from({ length: 90 }, (_, i) => ({ x: 20 + ((i * 97) % 1400), y: 338 + ((i * 31) % 40), c: i % 3 === 0 ? "#f0953a" : i % 3 === 1 ? "#ffffff" : "#cfe3f0" }));
  return (
    <svg ref={svg} aria-hidden="true" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="fx-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f3b57" />
          <stop offset=".5" stopColor="#2a7aab" />
          <stop offset="1" stopColor="#cfe3f0" />
        </linearGradient>
        <linearGradient id="fx-asphalt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4d7691" />
          <stop offset="1" stopColor="#173f5a" />
        </linearGradient>
        <radialGradient id="fx-glow" cx="50%" cy="0%" r="60%">
          <stop offset="0" stopColor="#fff" stopOpacity=".7" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1440" height={HY} fill="url(#fx-sky)" />
      <ellipse cx="720" cy={HY} rx="520" ry="90" fill="url(#fx-glow)" />
      {/* floodlight towers */}
      {[150, 420, 1020, 1290].map((x) => (
        <g key={x}>
          <rect x={x - 3} y="250" width="6" height={HY - 250} fill="#0f3b57" opacity=".85" />
          <rect x={x - 26} y="236" width="52" height="16" rx="3" fill="#0f3b57" />
          {[-18, -6, 6, 18].map((d) => <circle key={d} cx={x + d} cy="244" r="3.2" fill="#fff" />)}
        </g>
      ))}
      {/* grandstand */}
      <path d={`M0 ${HY} V338 L180 322 L520 330 L720 318 L920 330 L1260 322 L1440 338 V${HY}z`} fill="#16465f" />
      <rect y="338" width="1440" height={HY - 338} fill="#103a52" />
      {crowd.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r="2.4" fill={d.c} opacity=".85" />)}
      <rect y={HY - 6} width="1440" height="6" fill="#0f3b57" />
      {/* infield */}
      <rect y={HY} width="1440" height={900 - HY} fill="#bcd6e8" />
      {/* track */}
      <polygon points={`${VX},${HY} ${px(-HALF, 0.55)},${py(0.55)} ${px(HALF, 0.55)},${py(0.55)}`} fill="url(#fx-asphalt)" />
      {Array.from({ length: 28 }, (_, i) => (
        <polygon key={`c${i}`} ref={(el) => { if (el) curbs.current[i] = el; }} />
      ))}
      {Array.from({ length: 9 }, (_, i) => (
        <polygon key={`d${i}`} ref={(el) => { if (el) dashes.current[i] = el; }} fill="#fff" opacity=".85" />
      ))}
      {/* start/finish chequer line far away */}
      <polygon points={`${px(-HALF, 38)},${py(38)} ${px(HALF, 38)},${py(38)} ${px(HALF, 40)},${py(40)} ${px(-HALF, 40)},${py(40)}`} fill="#fff" opacity=".8" />
      {CARS.map((c, i) => (
        <g key={i} ref={(el) => { cars.current[i] = el; }}>
          <RearCar body={c.body} accent={c.accent} />
        </g>
      ))}
      <g ref={gantry}>
        <rect className="pl" fill="#0f3b57" />
        <rect className="pr" fill="#0f3b57" />
        <polygon className="beam" fill="#2a7aab" stroke="#fff" strokeWidth="2" />
        <text textAnchor="middle" fill="#fff" fontWeight="800" style={{ fontFamily: "var(--font-baloo), sans-serif", letterSpacing: ".08em" }}>PINGO · Your Mood.. Your Shirt</text>
      </g>
    </svg>
  );
}
