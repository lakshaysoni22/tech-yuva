import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pause, Play } from "lucide-react";
import SectionHead from "../ui/SectionHead";
import { sentence, stripEmoji, webpSrc } from "../../lib/content";

const DEFAULT_LINES = [
  "My goal was clear: to build the bridge I never had as a student.",
  "Education shouldn't live in outdated slides and passive exams.",
  "It should live in real deployments, real constraints and long hackathon nights.",
  "Tech Yuva is built by students, for students.",
];

export default function Founder({ cms }: { cms?: any }) {
  const name = cms?.name || "Lakshay Soni";
  const role = cms?.role || "Founder, Tech Yuva";
  const title = sentence(cms?.quote || cms?.title) || "From hello-world to system architects";
  const bio =
    cms?.biography || cms?.bio ||
    "I met hundreds of brilliant young developers stuck in tutorial hell, building the same to-do app with no exposure to a real launch. Tech Yuva exists to change that. We don't just teach. We build alongside you.";
  const photo = cms?.photo || cms?.avatarUrl || "/founder-photo.jpg";
  const lines: string[] = (Array.isArray(cms?.subtitles) && cms.subtitles.length ? cms.subtitles : DEFAULT_LINES).map((s: string) => stripEmoji(s).replace(/^["“]|["”]$/g, ""));

  const [playing, setPlaying] = useState(false);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setI((n) => (n + 1) % lines.length), 3800);
    return () => clearInterval(t);
  }, [playing, lines.length]);

  return (
    <section id="founder" className="mx-auto max-w-7xl px-5 pt-32 sm:px-8 lg:pt-44">
      <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-20">
        <figure className="relative mx-auto w-full max-w-[420px] lg:col-span-5">
          {/* circuit corner brackets */}
          <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute -inset-3 z-10 h-[calc(100%+24px)] w-[calc(100%+24px)]" preserveAspectRatio="none">
            <path d="M0 14 V0 H14 M86 0 H100 V14 M100 86 V100 H86 M14 100 H0 V86" fill="none" stroke="#5cc8ff" strokeOpacity="0.7" strokeWidth="0.6" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] bg-ink-800">
            <picture className="block h-full w-full">
              {webpSrc(photo) && <source srcSet={webpSrc(photo)!} type="image/webp" />}
              <img src={photo} alt={`Portrait of ${name}`} loading="lazy" decoding="async" width={767} height={1024}
                   className={`h-full w-full object-cover object-top transition-[transform,opacity,filter] duration-1000 ${playing ? "scale-105 opacity-30 blur-[2px]" : "grayscale-[0.55] hover:grayscale-0"}`} />
            </picture>
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-950/85 via-transparent to-transparent" />
            <AnimatePresence>
              {playing && (
                <motion.div className="absolute inset-0 flex flex-col items-center justify-center gap-6 p-7 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="flex h-14 items-end gap-1.5" aria-hidden>
                    {[0.9, 1.3, 0.7, 1.1, 1.5, 0.8, 1.2, 1.0, 0.75, 1.4, 0.95].map((d, k) => (
                      <span key={k} className="w-1.5 origin-bottom rounded-full bg-gradient-to-t from-saffron via-sky to-leaf" style={{ height: "100%", animation: `bar ${d}s ease-in-out ${k * 0.07}s infinite alternate` }} />
                    ))}
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.p key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.4 }}
                              className="font-display text-xl font-semibold leading-snug text-snow">“{lines[i]}”</motion.p>
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
            <figcaption className="absolute inset-x-0 bottom-0 p-6">
              <p className="font-display text-2xl font-bold text-snow">{name}</p>
              <p className="text-[15px] text-mist">{role}</p>
            </figcaption>
          </div>
        </figure>

        <div className="lg:col-span-7">
          <SectionHead label="Why it exists" hue="saffron" title={title} />
          <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-mist">{bio}</p>
          <button
            onClick={() => { setPlaying((p) => !p); setI(0); }}
            aria-pressed={playing}
            className="group mt-9 flex items-center gap-3 rounded-full border border-white/15 bg-white/[0.04] py-2 pl-2 pr-6 text-base font-semibold text-snow transition hover:border-saffron/60 hover:bg-white/[0.08]"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-b from-saffron-soft to-saffron text-ink-950">
              {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 translate-x-px fill-current" />}
            </span>
            {playing ? "Pause the vision" : "Hear the vision"}
          </button>
        </div>
      </div>
      <style>{`@keyframes bar{from{transform:scaleY(.18)}to{transform:scaleY(1)}}`}</style>
    </section>
  );
}
