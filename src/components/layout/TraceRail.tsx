import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { useRouter } from "../../lib/router";
import { useMediaQuery, useScrollSpy } from "../../hooks";

/**
 * The page rail: a circuit trace on the left edge that fills as you scroll,
 * with one node per section. It is both progress indicator and navigation —
 * the only place on the page where structure is drawn rather than described.
 */
export const RAIL_STOPS = [
  { id: "mission", label: "Mission" },
  { id: "programs", label: "Programs" },
  { id: "journey", label: "Journey" },
  { id: "founder", label: "Founder" },
  { id: "events", label: "Events" },
  { id: "gallery", label: "Gallery" },
  { id: "faq", label: "FAQ" },
  { id: "join", label: "Join" },
] as const;

const IDS = RAIL_STOPS.map((s) => s.id);
const GAP = 58;
const TOP = 16;
const H = TOP * 2 + GAP * (RAIL_STOPS.length - 1);
const X_A = 12, X_B = 22;

/** Orthogonal trace with 45° jogs between every pair of nodes. */
function buildPath() {
  const pts: { x: number; y: number }[] = [];
  let d = `M ${X_A} ${TOP}`;
  pts.push({ x: X_A, y: TOP });
  let x = X_A;
  for (let i = 1; i < RAIL_STOPS.length; i++) {
    const y0 = TOP + GAP * (i - 1);
    const nx = x === X_A ? X_B : X_A;
    const jog = Math.abs(nx - x);
    const yMid = y0 + GAP / 2;
    d += ` L ${x} ${yMid - jog / 2} L ${nx} ${yMid + jog / 2} L ${nx} ${y0 + GAP}`;
    pts.push({ x: nx, y: y0 + GAP });
    x = nx;
  }
  return { d, pts };
}

export default function TraceRail() {
  const { loc } = useRouter();
  // Needs ~1360px so the rail clears the 1280px content column.
  const desktop = useMediaQuery("(min-width: 1360px)");
  const onHome = loc.path === "/";
  const spy = useScrollSpy(IDS, onHome && desktop);
  const last = useRef<string | null>(null);
  if (spy) last.current = spy;
  const activeId = spy ?? last.current;
  const activeIdx = Math.max(0, IDS.indexOf(activeId as any));

  const { d, pts } = useMemo(buildPath, []);
  const [show, setShow] = useState(false);

  // Fill follows the page between the first and last stop.
  const { scrollY } = useScroll();
  const [range, setRange] = useState<[number, number]>([0, 1]);
  useEffect(() => {
    if (!(onHome && desktop)) return;
    const measure = () => {
      const a = document.getElementById(IDS[0]);
      const b = document.getElementById(IDS[IDS.length - 1]);
      if (!a || !b) return;
      const top = a.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.38;
      const bottom = b.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.38;
      setRange([top, Math.max(top + 1, bottom)]);
    };
    measure();
    const t = setTimeout(measure, 800);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [onHome, desktop]);

  useEffect(() => scrollY.on("change", (y) => setShow(y > range[0] - window.innerHeight * 0.6)), [scrollY, range]);

  const progress = useTransform(scrollY, (y) => Math.min(1, Math.max(0, (y - range[0]) / (range[1] - range[0]))));
  const smooth = useSpring(progress, { stiffness: 140, damping: 26, mass: 0.4 });

  if (!(onHome && desktop)) return null;

  return (
    <nav
      aria-label="Page sections"
      className={`fixed left-4 top-1/2 z-40 -translate-y-1/2 transition-all duration-700 ${show ? "translate-x-0 opacity-100" : "-translate-x-4 opacity-0 pointer-events-none"} ${activeId === "gallery" && show ? "!opacity-20 hover:!opacity-100" : ""}`}
    >
      <div className="relative" style={{ width: 120, height: H }}>
        <svg width="34" height={H} viewBox={`0 0 34 ${H}`} className="absolute left-0 top-0 overflow-visible" aria-hidden>
          <path d={d} fill="none" stroke="rgba(140,175,255,0.18)" strokeWidth="1.5" strokeLinejoin="round" />
          <motion.path d={d} fill="none" stroke="url(#railGrad)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" pathLength={1} style={{ pathLength: smooth }} />
          <defs>
            <linearGradient id="railGrad" x1="0" y1="0" x2="0" y2={H} gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#ff8a1f" />
              <stop offset="0.5" stopColor="#5cc8ff" />
              <stop offset="1" stopColor="#27c75f" />
            </linearGradient>
          </defs>
        </svg>

        <ul>
          {RAIL_STOPS.map((s, i) => {
            const p = pts[i];
            const reached = i <= activeIdx;
            const isActive = i === activeIdx;
            return (
              <li key={s.id} className="absolute" style={{ left: p.x - 9, top: p.y - 9 }}>
                <a
                  href={`#${s.id}`}
                  onClick={(e) => { e.preventDefault(); document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" }); }}
                  aria-label={s.label}
                  aria-current={isActive ? "location" : undefined}
                  className="group relative flex h-[18px] w-[18px] items-center justify-center rounded-full"
                >
                  <span className={`absolute inset-0 rounded-full border-[1.5px] transition-all duration-500 ${
                    reached ? "border-sky bg-ink-950 shadow-[0_0_14px_rgba(92,200,255,0.65)]" : "border-ink-600 bg-ink-950"}`} />
                  <span className={`relative h-[6px] w-[6px] rounded-full transition-all duration-500 ${
                    isActive ? "scale-125 bg-saffron" : reached ? "bg-sky" : "bg-ink-600"}`} />
                  <span className={`pointer-events-none absolute left-7 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium transition-all duration-300 ${
                    isActive ? "translate-x-0 text-snow opacity-100 max-[1535px]:opacity-0" : "-translate-x-1 text-mist opacity-0 group-hover:translate-x-0 group-hover:opacity-100"}`}>
                    {s.label}
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
