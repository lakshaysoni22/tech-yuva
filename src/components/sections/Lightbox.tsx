import React, { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEscape, useFocusTrap, useLockBody } from "../../hooks";
import { webpSrc, type Moment } from "../../lib/content";

interface Props { items: Moment[]; index: number | null; onIndex: (i: number | null) => void }

/** Full-screen viewer. Arrow keys, swipe and click-outside all work. */
export default function Lightbox({ items, index, onIndex }: Props) {
  const open = index !== null;
  const panel = useRef<HTMLDivElement>(null);
  const dir = useRef(1);
  useLockBody(open);
  useEscape(() => onIndex(null), open);
  useFocusTrap(panel, open);

  const go = useCallback((d: number) => {
    if (index === null) return;
    dir.current = d;
    onIndex((index + d + items.length) % items.length);
  }, [index, items.length, onIndex]);

  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [open, go]);

  // warm the neighbours so arrow keys feel instant
  useEffect(() => {
    if (index === null) return;
    [1, -1].forEach((d) => {
      const m = items[(index + d + items.length) % items.length];
      if (m) { const img = new Image(); img.src = webpSrc(m.src) || m.src; }
    });
  }, [index, items]);

  const m = index !== null ? items[index] : null;

  return createPortal(
    <AnimatePresence>
      {open && m && (
        <motion.div
          className="fixed inset-0 z-[110] flex flex-col bg-ink-950/95 backdrop-blur-xl"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
        >
          <div ref={panel} role="dialog" aria-modal="true" aria-label={`Photo: ${m.title}`} className="flex min-h-0 flex-1 flex-col">
            <div className="flex items-center justify-between px-5 py-4 sm:px-8">
              <p className="numeral text-sm text-haze">{String((index ?? 0) + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}</p>
              <button onClick={() => onIndex(null)} aria-label="Close photo viewer" className="rounded-full border border-white/15 p-2.5 text-snow transition hover:bg-white/10">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-16" onClick={(e) => { if (e.target === e.currentTarget) onIndex(null); }}>
              <button onClick={() => go(-1)} aria-label="Previous photo" className="absolute left-3 z-10 hidden rounded-full border border-white/15 bg-ink-900/70 p-3 text-snow transition hover:bg-white/10 sm:block">
                <ChevronLeft className="h-6 w-6" />
              </button>
              <AnimatePresence mode="popLayout" custom={dir.current} initial={false}>
                <motion.img
                  key={m.id} src={webpSrc(m.src) || m.src} alt={`${m.title}, ${m.event}`} decoding="async"
                  custom={dir.current}
                  variants={{
                    enter: (d: number) => ({ opacity: 0, x: d * 60 }),
                    center: { opacity: 1, x: 0 },
                    exit: (d: number) => ({ opacity: 0, x: d * -60 }),
                  }}
                  initial="enter" animate="center" exit="exit"
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.35}
                  onDragEnd={(_, info) => { if (info.offset.x < -80) go(1); else if (info.offset.x > 80) go(-1); }}
                  className="max-h-full max-w-full cursor-grab touch-pan-y select-none rounded-2xl object-contain shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] active:cursor-grabbing"
                  draggable={false}
                />
              </AnimatePresence>
              <button onClick={() => go(1)} aria-label="Next photo" className="absolute right-3 z-10 hidden rounded-full border border-white/15 bg-ink-900/70 p-3 text-snow transition hover:bg-white/10 sm:block">
                <ChevronRight className="h-6 w-6" />
              </button>
            </div>

            <div className="mx-auto w-full max-w-3xl px-5 py-6 text-center sm:px-8">
              <p className="font-display text-xl font-semibold text-snow">{m.title}</p>
              <p className="mt-1 text-[15px] text-mist">{m.event}{m.caption ? ` · ${m.caption}` : ""}</p>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
