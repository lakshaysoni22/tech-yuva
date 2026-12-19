import React, { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

/** Animates "500+" / "1,000+" / "₹50,000+" from 0 once it scrolls into view. */
export default function CountUp({ value, duration = 1.6, className = "" }: { value: string; duration?: number; className?: string }) {
  const m = value.match(/^(\D*)([\d,]+(?:\.\d+)?)(.*)$/);
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const target = m ? parseFloat(m[2].replace(/,/g, "")) : 0;
  const [n, setN] = useState(reduce ? target : 0);

  useEffect(() => {
    if (!m || !seen || reduce) { if (m) setN(target); return; }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 4); // ease-out quart
      setN(target * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, target, duration, reduce]);

  if (!m) return <span className={className}>{value}</span>;
  const decimals = m[2].includes(".") ? m[2].split(".")[1].length : 0;
  const shown = n.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: m[2].includes(",") });
  return (
    <span ref={ref} className={className} aria-label={value}>
      <span aria-hidden>{m[1]}{shown}{m[3]}</span>
    </span>
  );
}
