import React from "react";
import { Calendar, MessageCircle, Play } from "lucide-react";
import CircuitStage from "./CircuitStage";
import Button from "../ui/Button";
import { Link } from "../../lib/router";
import { SITE, eventSlug, eventStart, formatEventDate } from "../../lib/content";
import { useCountdown } from "../../hooks";
import type { EventItem } from "../../types";

const LINES = [
  { text: "Stop watching tutorials.", dim: true },
  { text: "Start shipping.", dim: false },
];

function Unit({ v, l }: { v: number; l: string }) {
  return (
    <span className="flex items-baseline gap-1">
      <span className="numeral w-[2ch] text-right text-[17px] text-snow">{String(v).padStart(2, "0")}</span>
      <span className="text-xs text-haze">{l}</span>
    </span>
  );
}

/** Live "what's next" strip. Falls back to a join prompt when nothing is scheduled. */
function NextUp({ event }: { event: EventItem | null }) {
  const cd = useCountdown(event ? eventStart(event) : null);
  const shell = "mx-auto flex w-fit max-w-full items-center gap-3 rounded-full border border-white/10 bg-ink-850/70 py-2.5 pl-4 pr-5 text-sm backdrop-blur-xl";

  if (!event) {
    return (
      <a href={SITE.whatsapp} target="_blank" rel="noopener noreferrer" className={`${shell} group transition hover:border-leaf/50`}>
        <span className="relative flex h-2.5 w-2.5"><span className="ping-soft absolute inset-0 rounded-full bg-leaf/70" /><span className="relative h-2.5 w-2.5 rounded-full bg-leaf" /></span>
        <span className="text-mist">The next event is being planned.</span>
        <span className="font-semibold text-snow underline-offset-4 group-hover:underline">Hear first on WhatsApp</span>
      </a>
    );
  }
  return (
    <Link to={`/events/${eventSlug(event)}`} className={`${shell} group flex-wrap justify-center transition hover:border-saffron/50 sm:flex-nowrap`}>
      <span className="relative flex h-2.5 w-2.5 shrink-0"><span className="ping-soft absolute inset-0 rounded-full bg-saffron/70" /><span className="relative h-2.5 w-2.5 rounded-full bg-saffron" /></span>
      <span className="max-w-[30ch] truncate font-semibold text-snow">{event.title}</span>
      <span className="hidden text-haze sm:inline">{formatEventDate(event, { year: undefined })}</span>
      {!cd.done && (
        <span className="flex items-center gap-3 border-l border-white/10 pl-3" aria-label={`Starts in ${cd.d} days ${cd.h} hours`}>
          <Unit v={cd.d} l="d" /><Unit v={cd.h} l="h" /><Unit v={cd.m} l="m" /><span className="hidden sm:flex"><Unit v={cd.s} l="s" /></span>
        </span>
      )}
    </Link>
  );
}

export default function Hero({ hero, next, onWatch }: { hero?: any; next: EventItem | null; onWatch: () => void }) {
  const sub =
    hero?.description?.trim() ||
    "Tech Yuva is a student-led tech community in Delhi-NCR. Hackathons, hands-on workshops and industry visits that turn learners into builders.";
  const ctaText = hero?.ctaButton1Text?.trim();
  const ctaLink = hero?.ctaButton1Link?.trim();
  const primaryHref = /^https?:/.test(ctaLink || "") ? ctaLink : SITE.whatsapp;

  return (
    <section id="top" className="relative isolate overflow-hidden pb-6 pt-20 sm:pt-24">
      <div className="blueprint absolute inset-0 -z-10" aria-hidden />
      <div aria-hidden className="absolute left-1/2 top-[12%] -z-10 h-[620px] w-[min(1100px,140vw)] -translate-x-1/2 rounded-full opacity-80"
           style={{ background: "radial-gradient(closest-side, rgba(47,140,255,0.22), rgba(47,140,255,0) 70%)" }} />

      <CircuitStage />

      <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-8">
        <h1 className="display-xl text-[clamp(2.7rem,8vw,5.8rem)]">
          {LINES.map((line, li) => (
            <span key={li} className={`block ${line.dim ? "text-snow/55" : "text-snow"}`}>
              {line.text.split(" ").map((w, wi) => (
                <span key={wi} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                  <span className="rise-word" style={{ animationDelay: `${0.16 + li * 0.16 + wi * 0.05}s`, animationDuration: "0.65s" }}>{w}</span>
                  {" "}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <p className="rise-word mx-auto mt-7 max-w-[56ch] text-[clamp(1.05rem,1.6vw,1.25rem)] leading-relaxed text-mist" style={{ animationDelay: "0.42s", animationDuration: "0.65s", display: "block" }}>
          {sub}
        </p>

        <div className="rise-word mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row" style={{ animationDelay: "0.52s", animationDuration: "0.65s", display: "flex" }}>
          <Button href={primaryHref} variant="saffron" size="lg" magnetic className="w-full sm:w-auto">
            <MessageCircle className="h-5 w-5" /> {ctaText && !/^(join community|secure pass)$/i.test(ctaText) ? ctaText : "Join the community"}
          </Button>
          <Button to="/events" variant="ghost" size="lg" className="w-full sm:w-auto">
            <Calendar className="h-5 w-5" /> See events
          </Button>
          <button onClick={onWatch} className="group flex h-14 items-center gap-2.5 rounded-full px-5 text-base font-semibold text-mist transition hover:text-snow">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 transition group-hover:border-sky group-hover:bg-sky/15">
              <Play className="h-3.5 w-3.5 translate-x-px fill-current" />
            </span>
            Watch the intro
          </button>
        </div>

        <div className="rise-word mt-10 block" style={{ animationDelay: "0.64s", animationDuration: "0.65s", display: "block" }}>
          <NextUp event={next} />
        </div>
      </div>
    </section>
  );
}
