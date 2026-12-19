import React, { useEffect, useRef, useState } from "react";
import { Node } from "../ui/Node";

const WORDS = ["Hackathons", "Workshops", "Cybersecurity", "AI bootcamps", "Web development", "Industry visits", "Open source", "Pitch nights", "Student-led"];
const HUES = ["saffron", "blue", "leaf"] as const;

/** Slow ticker under the hero. Pauses on hover or when offscreen; static for reduced motion. */
export default function Ticker() {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "100px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const row = (k: string) => (
    <ul key={k} className="flex shrink-0 items-center" aria-hidden={k === "b"}>
      {WORDS.map((w, i) => (
        <li key={w} className="flex items-center">
          <span className={`px-7 font-display text-[clamp(1.4rem,3vw,2.2rem)] font-semibold tracking-[-0.02em] ${i % 2 ? "outline-text" : "text-snow/80"}`}
                style={{ fontVariationSettings: '"wdth" 85' }}>{w}</span>
          <Node hue={HUES[i % 3]} size={14} />
        </li>
      ))}
    </ul>
  );
  return (
    <div ref={ref} className={`marquee relative overflow-hidden border-y border-white/10 bg-ink-900/50 py-5 ${inView ? "" : "anim-paused"}`} role="region" aria-label="What we do">
      <div className="marquee-track flex w-max">{row("a")}{row("b")}</div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-ink-950 to-transparent" />
      <div aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-ink-950 to-transparent" />
    </div>
  );
}
