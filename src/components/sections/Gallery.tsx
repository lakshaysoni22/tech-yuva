import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import SectionHead from "../ui/SectionHead";
import Lightbox from "./Lightbox";
import { sentence, toMoments, webpSrc, type Moment } from "../../lib/content";

const Frame = React.memo(function Frame({ m, i, onOpen }: { m: Moment; i: number; onOpen: (i: number) => void }) {
  const portrait = m.ratio === "portrait";
  const wp = webpSrc(m.src);
  return (
    <figure className={`group relative shrink-0 ${portrait ? "w-[62vw] sm:w-[300px]" : "w-[82vw] sm:w-[480px]"}`}>
      <button
        onClick={() => onOpen(i)}
        aria-label={`Open photo: ${m.title}`}
        className={`relative block w-full overflow-hidden rounded-2xl border border-white/10 bg-ink-850 ${portrait ? "aspect-[3/4]" : "aspect-[4/3]"}`}
      >
        <picture className="block h-full w-full">
          {wp && <source srcSet={wp} type="image/webp" />}
          <img
            src={m.src} alt={`${m.title}, ${m.event}`} loading="lazy" decoding="async" draggable={false}
            width={portrait ? 900 : 1200} height={portrait ? 1200 : 900}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
          />
        </picture>
        <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-100" />
        {m.stat && (
          <span className="absolute right-3 top-3 rounded-full border border-white/15 bg-ink-950/70 px-3 py-1 text-[13px] font-semibold text-snow backdrop-blur-md">
            <span className="numeral text-saffron-soft">{sentence(m.stat.value)}</span> <span className="text-mist">{sentence(m.stat.label)}</span>
          </span>
        )}
      </button>
      <figcaption className="mt-3 px-1">
        <p className="line-clamp-2 font-display text-lg font-semibold leading-snug text-snow">{m.title}</p>
        <p className="truncate text-[15px] text-haze">{m.event}</p>
      </figcaption>
    </figure>
  );
});

export default function Gallery({ items }: { items?: any[] }) {
  const moments = useMemo(() => toMoments(items), [items]);
  const [open, setOpen] = useState<number | null>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const track = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef(0);
  const drag = useRef({ down: false, x: 0, left: 0, moved: false });

  // Direct DOM transform for the progress bar avoids React re-renders on every scroll pixel.
  const measureNow = useCallback(() => {
    rafRef.current = 0;
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const p = max > 0 ? el.scrollLeft / max : 0;
    if (barRef.current) barRef.current.style.transform = `scaleX(${Math.max(0.04, p)})`;
    const start = el.scrollLeft < 8;
    const end = el.scrollLeft > max - 8;
    setEdge((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
  }, []);

  const measure = useCallback(() => {
    if (!rafRef.current) rafRef.current = requestAnimationFrame(measureNow);
  }, [measureNow]);

  useEffect(() => {
    measureNow();
    window.addEventListener("resize", measure, { passive: true });
    return () => {
      window.removeEventListener("resize", measure);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [measureNow, measure, moments.length]);

  const page = (d: number) => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: d * Math.max(320, el.clientWidth * 0.7), behavior: reduce ? "auto" : "smooth" });
  };

  // Mouse drag-to-scroll. Touch and trackpads already scroll natively.
  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const el = track.current!;
    drag.current = { down: true, x: e.clientX, left: el.scrollLeft, moved: false };
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d.down) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      track.current!.style.scrollSnapType = "none";
      track.current!.style.cursor = "grabbing";
    }
    if (d.moved) track.current!.scrollLeft = d.left - dx;
  };
  const end = () => {
    const el = track.current;
    if (drag.current.down && el) { el.style.scrollSnapType = ""; el.style.cursor = ""; }
    drag.current.down = false;
    setTimeout(() => { drag.current.moved = false; }, 0);
  };
  const guardClick = (e: React.MouseEvent) => { if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); } };

  const arrow = "flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-snow transition hover:border-sky/60 hover:bg-white/10 disabled:opacity-30 disabled:hover:border-white/15 disabled:hover:bg-white/[0.04]";

  return (
    <section id="gallery" className="pt-32 lg:pt-44">
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-5 sm:px-8">
        <SectionHead label="Gallery" hue="leaf" title="Real rooms, real people." lead="Moments from our workshops, hackathons and campus visits. Drag, swipe or open any photo." />
        <div className="hidden gap-2 sm:flex">
          <button className={arrow} onClick={() => page(-1)} disabled={edge.start} aria-label="Scroll gallery back"><ChevronLeft className="h-5 w-5" /></button>
          <button className={arrow} onClick={() => page(1)} disabled={edge.end} aria-label="Scroll gallery forward"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>

      <div
        ref={track} onScroll={measure}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={end} onPointerLeave={end} onPointerCancel={end}
        onClickCapture={guardClick}
        className="strip mt-12 flex cursor-grab items-start gap-4 overflow-x-auto px-5 pb-4 scroll-pl-5 sm:gap-5 sm:px-8 sm:scroll-pl-8 lg:px-[max(2rem,calc((100vw-80rem)/2+2rem))] lg:scroll-pl-[max(2rem,calc((100vw-80rem)/2+2rem))]"
        role="group" aria-label="Photo gallery"
      >
        {moments.map((m, i) => <Frame key={m.id} m={m} i={i} onOpen={setOpen} />)}
        <div aria-hidden className="w-1 shrink-0" />
      </div>

      <div className="mx-auto mt-6 max-w-7xl px-5 sm:px-8">
        <div className="h-[3px] overflow-hidden rounded-full bg-white/10" aria-hidden>
          <div ref={barRef} className="h-full origin-left rounded-full bg-gradient-to-r from-saffron via-sky to-leaf will-change-transform" style={{ transform: "scaleX(0.04)" }} />
        </div>
      </div>

      <Lightbox items={moments} index={open} onIndex={setOpen} />
    </section>
  );
}
