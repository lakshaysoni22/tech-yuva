import React from "react";
import CountUp from "../ui/CountUp";
import { DEFAULT_STATS, parseJSON } from "../../lib/content";

const COLORS = ["text-snow", "text-saffron-soft", "text-snow", "text-leaf-soft"];

export default function Stats({ hero }: { hero?: any }) {
  const cms = parseJSON<{ label: string; value: string }[]>(hero?.stats, []);
  const stats = (Array.isArray(cms) && cms.length >= 2 ? cms : DEFAULT_STATS).slice(0, 4);

  return (
    <section aria-label="Community in numbers" className="relative mx-auto max-w-7xl px-5 pt-20 sm:px-8">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className="bg-ink-950 px-6 py-8 sm:px-8 sm:py-10">
            <dd className={`numeral text-[clamp(2.4rem,5vw,4rem)] leading-none ${COLORS[i % 4]}`}>
              <CountUp value={s.value} />
            </dd>
            <dt className="mt-3 max-w-[20ch] text-[15px] leading-snug text-mist">{s.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
