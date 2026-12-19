import React, { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import TechYuvaLogo from "../TechYuvaLogo";

/**
 * Hero centrepiece. The emblem sits in the middle of a 1600×460 board of
 * circuit traces — the same motif as the brand's own intro film. The traces
 * draw in once, pulses then run outward forever (paused when offscreen), and
 * a cursor "flashlight" brightens whatever the pointer is near. Top→bottom the
 * traces carry saffron, white and green (the flag's order).
 */

const W = 1600, H = 460, CX = 800, CY = 230;
const S = 400;                 // emblem size in board units
const RING = S * 0.451 + 6;    // measured outer radius of the logo ring (+ breathing room)

const polar = (deg: number) => {
  const r = (deg * Math.PI) / 180;
  return [Math.round(CX + RING * Math.cos(r)), Math.round(CY + RING * Math.sin(r))] as const;
};

type T = { d: string; end: [number, number]; hue: "saffron" | "white" | "leaf"; delay: number; dur: number };

const build = (): T[] => {
  const [a1x, a1y] = polar(-52);
  const [a2x, a2y] = polar(-27);
  const [a3x, a3y] = polar(-9);
  const [b3x, b3y] = polar(9);
  const [a4x, a4y] = polar(27);
  const [a5x, a5y] = polar(52);
  return [
    { d: `M${a1x} ${a1y} H${a1x + 90} L${a1x + 140} ${a1y - 50} H1360`,                                end: [1360, a1y - 50], hue: "saffron", delay: 0.00, dur: 5.2 },
    { d: `M${a2x} ${a2y} H1110 L1160 ${a2y - 50} H1250 L1285 ${a2y - 85} H1470`,                         end: [1470, a2y - 85], hue: "saffron", delay: 0.12, dur: 6.4 },
    { d: `M${a3x} ${a3y} H1290`,                                                                          end: [1290, a3y],      hue: "white",   delay: 0.22, dur: 4.4 },
    { d: `M${b3x} ${b3y} H1075 L1115 ${b3y + 40} H1420`,                                                  end: [1420, b3y + 40],  hue: "white",   delay: 0.30, dur: 5.8 },
    { d: `M${a4x} ${a4y} H1110 L1160 ${a4y + 50} H1250 L1285 ${a4y + 85} H1470`,                         end: [1470, a4y + 85],  hue: "leaf",    delay: 0.40, dur: 6.0 },
    { d: `M${a5x} ${a5y} H${a5x + 90} L${a5x + 140} ${a5y + 50} H1360`,                                  end: [1360, a5y + 50],  hue: "leaf",    delay: 0.50, dur: 5.0 },
  ];
};

const COLOR = { saffron: "#ff9b3d", white: "#cfe4ff", leaf: "#3ddc7a" } as const;

export default function CircuitStage() {
  const traces = React.useMemo(build, []);
  const stage = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [inView, setInView] = useState(true);

  // Pause decorative continuous SVG/ring animations while scrolled past the hero.
  useEffect(() => {
    const el = stage.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "120px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Emblem tilt follows the pointer (springs keep it feeling heavy, not twitchy).
  const px = useMotionValue(0), py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 120, damping: 18 }), sy = useSpring(py, { stiffness: 120, damping: 18 });
  const rotY = useTransform(sx, [-1, 1], [-14, 14]);
  const rotX = useTransform(sy, [-1, 1], [11, -11]);

  useEffect(() => {
    const el = stage.current;
    if (!el || reduce) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0, ex = 0, ey = 0;
    const apply = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--hx", `${ex - r.left}px`);
      el.style.setProperty("--hy", `${ey - r.top}px`);
      px.set(Math.max(-1, Math.min(1, (ex - (r.left + r.width / 2)) / (window.innerWidth / 2))));
      py.set(Math.max(-1, Math.min(1, (ey - (r.top + r.height / 2)) / 420)));
    };
    const move = (e: PointerEvent) => { ex = e.clientX; ey = e.clientY; if (!raf) raf = requestAnimationFrame(apply); };
    const leave = () => { px.set(0); py.set(0); el.style.setProperty("--hx", "-999px"); };
    const host = el.closest("section") ?? el;
    host.addEventListener("pointermove", move as any, { passive: true });
    host.addEventListener("pointerleave", leave);
    return () => { host.removeEventListener("pointermove", move as any); host.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); };
  }, [px, py, reduce]);

  const board = (bright: boolean) => (
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full overflow-visible" aria-hidden>
      {[false, true].map((mirror) => (
        <g key={String(mirror)} transform={mirror ? `translate(${W},0) scale(-1,1)` : undefined}>
          {traces.map((t, i) => {
            const c = COLOR[t.hue];
            if (bright) {
              return (
                <g key={i}>
                  <path d={t.d} fill="none" stroke={c} strokeOpacity="0.28" strokeWidth="9" strokeLinejoin="round" />
                  <path d={t.d} fill="none" stroke={c} strokeWidth="3" strokeLinejoin="round" pathLength={1} />
                </g>
              );
            }
            return (
              <g key={i}>
                <path d={t.d} fill="none" stroke={c} strokeOpacity="0.32" strokeWidth="1.6" strokeLinejoin="round" pathLength={1}
                      className="trace-draw" style={{ animationDelay: `${0.12 + t.delay * 0.7}s`, animationDuration: "1.1s" }} />
                {!reduce && (
                  <>
                    {/* Dual-stroke glow avoids expensive per-frame SVG drop-shadow filters */}
                    <path d={t.d} fill="none" stroke={c} strokeOpacity="0.3" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" pathLength={1}
                          className="trace-pulse" style={{ animationDuration: `${t.dur}s`, animationDelay: `${1.1 + t.delay * 3}s` }} />
                    <path d={t.d} fill="none" stroke={c} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" pathLength={1}
                          className="trace-pulse" style={{ animationDuration: `${t.dur}s`, animationDelay: `${1.1 + t.delay * 3}s` }} />
                  </>
                )}
              </g>
            );
          })}
          {traces.map((t, i) => (
            <g key={`n${i}`} className="node-pop" style={{ animationDelay: `${0.75 + t.delay * 0.7}s` }}>
              <circle cx={t.end[0]} cy={t.end[1]} r="8" fill="#040c1f" stroke={COLOR[t.hue]} strokeWidth="1.8" strokeOpacity={bright ? 1 : 0.7} />
              <circle cx={t.end[0]} cy={t.end[1]} r="3" fill={COLOR[t.hue]} fillOpacity={bright ? 1 : 0.85} />
            </g>
          ))}
        </g>
      ))}
    </svg>
  );

  return (
    <div
      ref={stage}
      className={`relative mx-auto h-[280px] w-full [contain:layout_style_paint] sm:h-[340px] md:h-[390px] ${inView ? "" : "anim-paused"}`}
      style={{ ["--hx" as any]: "-999px", ["--hy" as any]: "-999px" }}
    >
      {/* dim base layer + GPU-cheap dual-stroke pulses */}
      <div className="absolute inset-0">{board(false)}</div>

      {/* flashlight layer: same traces, revealed only around the cursor */}
      {!reduce && (
        <div
          className="pointer-events-none absolute inset-0 hidden [@media(hover:hover)]:block"
          style={{
            maskImage: "radial-gradient(230px circle at var(--hx) var(--hy), #000 0%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(230px circle at var(--hx) var(--hy), #000 0%, transparent 100%)",
          }}
        >
          {board(true)}
        </div>
      )}

      {/* emblem */}
      <div className="absolute left-1/2 top-1/2 h-[87%] -translate-x-1/2 -translate-y-1/2 aspect-square [perspective:1000px]">
        <motion.div style={{ rotateX: reduce ? 0 : rotX, rotateY: reduce ? 0 : rotY, transformStyle: "preserve-3d" }} className="floaty h-full w-full"
                    initial={{ opacity: 0, scale: 0.86 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}>
          <TechYuvaLogo size="100%" priority glow />
          {/* slow orbit: a dashed ring with two riding nodes */}
          <svg viewBox="0 0 100 100" className="orbit-ring pointer-events-none absolute inset-[-6%] h-[112%] w-[112%]" aria-hidden>
            <circle cx="50" cy="50" r="49" fill="none" stroke="rgba(92,200,255,0.28)" strokeWidth="0.25" strokeDasharray="0.8 2.4" />
            <circle cx="50" cy="1" r="1.1" fill="#ff9b3d" />
            <circle cx="50" cy="99" r="1.1" fill="#3ddc7a" />
          </svg>
        </motion.div>
      </div>
    </div>
  );
}
