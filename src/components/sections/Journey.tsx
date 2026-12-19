import React, { useRef } from "react";
import { useInView } from "motion/react";
import SectionHead from "../ui/SectionHead";
import { HUE } from "../ui/Node";
import { JOURNEY } from "../../lib/content";

function Step({ i, step, where, body, hue }: (typeof JOURNEY)[number] & { i: number }) {
  const ref = useRef<HTMLLIElement>(null);
  // "active" while the step crosses the middle band of the viewport
  const active = useInView(ref, { margin: "-42% 0px -42% 0px" });
  const h = HUE[hue];
  return (
    <li ref={ref} className="relative grid grid-cols-[3.5rem_1fr] gap-5 pb-16 last:pb-0 sm:grid-cols-[5rem_1fr] sm:gap-8">
      <div className="relative flex flex-col items-center">
        <span className={`z-10 flex h-14 w-14 items-center justify-center rounded-full border-2 bg-ink-950 font-display text-xl font-bold transition-all duration-500 sm:h-[4.5rem] sm:w-[4.5rem] sm:text-2xl ${
          active ? `${h.text} scale-110 border-current shadow-[0_0_34px_-4px_currentColor]` : "border-ink-600 text-haze"}`}>
          {i + 1}
        </span>
        <span aria-hidden className="mt-2 w-px flex-1 bg-gradient-to-b from-ink-600 to-transparent group-last:hidden" />
      </div>
      <div className={`pt-1.5 transition-all duration-500 ${active ? "translate-x-0 opacity-100" : "translate-x-0 opacity-55"}`}>
        <p className={`text-[15px] font-semibold ${h.text}`}>{where}</p>
        <h3 className="mt-1 font-display text-[clamp(2rem,4.4vw,3.4rem)] font-bold leading-none tracking-[-0.03em] text-snow">{step}</h3>
        <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-mist">{body}</p>
      </div>
    </li>
  );
}

export default function Journey() {
  return (
    <section id="journey" className="mx-auto max-w-7xl px-5 pt-32 sm:px-8 lg:pt-44">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-32">
            <SectionHead
              label="The path" hue="leaf"
              title="Learn, build, pitch, lead."
              lead="Every member follows the same loop. Each step is a real event with real people, so you always know what to do next."
            />
          </div>
        </div>
        <ol className="lg:col-span-7">
          {JOURNEY.map((s, i) => <Step key={s.step} i={i} {...s} />)}
        </ol>
      </div>
    </section>
  );
}
