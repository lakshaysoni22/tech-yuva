import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import TechYuvaLogo from "../TechYuvaLogo";

const KEY = "ty_intro_seen";

export const shouldPlayIntro = () => {
  if (typeof window === "undefined") return false;
  if (window.location.pathname !== "/") return false; // deep links go straight to content
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try { return !sessionStorage.getItem(KEY); } catch { return false; }
};

/**
 * A 1.5-second arrival: the emblem lands, two traces draw outward from it
 * (the same motif the hero and rail use), then the curtain lifts.
 * Plays once per session and can be skipped with a click or key press.
 */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    try { sessionStorage.setItem(KEY, "1"); } catch { /* ignore */ }
    const t = setTimeout(() => setLeaving(true), 550);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const skip = () => setLeaving(true);
    window.addEventListener("keydown", skip, { once: true });
    return () => window.removeEventListener("keydown", skip);
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex cursor-pointer items-center justify-center bg-ink-950 will-change-transform"
      onClick={() => setLeaving(true)}
      initial={false}
      animate={leaving ? { y: "-100%" } : { y: "0%" }}
      transition={{ duration: 0.44, ease: [0.76, 0, 0.24, 1] }}
      onAnimationComplete={() => { if (leaving) onDone(); }}
      role="status" aria-label="Loading Tech Yuva"
    >
      <div className="blueprint absolute inset-0 opacity-70" aria-hidden />
      <svg aria-hidden viewBox="0 0 1000 200" className="absolute left-1/2 top-1/2 w-[min(1000px,150vw)] -translate-x-1/2 -translate-y-1/2 overflow-visible">
        {[
          "M 380 100 H 120 L 80 60 H 0",
          "M 380 100 H 200 L 160 140 H 0",
          "M 620 100 H 880 L 920 60 H 1000",
          "M 620 100 H 800 L 840 140 H 1000",
        ].map((p, i) => (
          <g key={i}>
            <path d={p} pathLength={1} fill="none" stroke="#2f8cff" strokeOpacity="0.55" strokeWidth="1.5" className="trace-draw" style={{ animationDelay: `${0.06 + i * 0.04}s`, animationDuration: "0.48s" }} />
          </g>
        ))}
      </svg>

      <div className="relative flex flex-col items-center">
        <motion.div initial={{ scale: 0.84, opacity: 0, rotate: -6 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}>
          <TechYuvaLogo size={176} priority glow />
        </motion.div>
        <div className="mt-8 h-[3px] w-44 overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="tricolor h-full origin-left"
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>
    </motion.div>
  );
}
