import React from "react";
import { ArrowUpRight, CalendarPlus, Clock, MapPin } from "lucide-react";
import { Link } from "../../lib/router";
import { HUE } from "../ui/Node";
import Button from "../ui/Button";
import { spotMove, useCountdown } from "../../hooks";
import {
  CATEGORY_HUE, CATEGORY_LABEL, downloadICS, eventParts, eventSlug, eventStart,
} from "../../lib/content";
import type { EventItem } from "../../types";

export const registrationState = (e: EventItem) => {
  if (e.metadata?.registrationOpen === false) return { open: false, label: e.metadata?.registrationMessage || "Registration closed" };
  return { open: true, label: "Register" };
};

export function CategoryPill({ e }: { e: EventItem }) {
  const h = HUE[CATEGORY_HUE[e.category] ?? "blue"];
  return <span className={`inline-flex items-center rounded-full border px-3 py-1 text-[13px] font-semibold ${h.border} ${h.bg} ${h.text}`}>{CATEGORY_LABEL[e.category] ?? "Event"}</span>;
}

export function Countdown({ event, size = "md" }: { event: EventItem; size?: "md" | "lg" }) {
  const cd = useCountdown(eventStart(event));
  if (cd.done) return <p className="text-sm font-medium text-leaf-soft">Happening now or just wrapped</p>;
  const cells: [number, string][] = [[cd.d, "days"], [cd.h, "hours"], [cd.m, "min"], [cd.s, "sec"]];
  return (
    <div className="flex gap-2.5" role="timer" aria-label={`Starts in ${cd.d} days, ${cd.h} hours, ${cd.m} minutes`}>
      {cells.map(([v, l]) => (
        <div key={l} className={`rounded-xl border border-white/10 bg-ink-950/60 text-center ${size === "lg" ? "min-w-[72px] px-3 py-3" : "min-w-[58px] px-2.5 py-2"}`}>
          <div className={`numeral leading-none text-snow ${size === "lg" ? "text-4xl" : "text-2xl"}`}>{String(v).padStart(2, "0")}</div>
          <div className="mt-1 text-[11px] text-haze">{l}</div>
        </div>
      ))}
    </div>
  );
}

interface TicketProps { event: EventItem; onRegister: (e: EventItem) => void; featured?: boolean }

/** Upcoming event as a ticket: main body, perforation, date stub. */
export function TicketCard({ event, onRegister, featured }: TicketProps) {
  const p = eventParts(event);
  const reg = registrationState(event);
  const hue = HUE[CATEGORY_HUE[event.category] ?? "blue"];
  const slug = eventSlug(event);
  const notch = "absolute z-10 h-6 w-6 rounded-full border border-white/10 bg-ink-950";

  return (
    <article onPointerMove={spotMove} className={`spot ${hue.spot} group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-ink-850 to-ink-900 md:flex-row`}>
      <div className="flex-1 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <CategoryPill e={event} />
          {event.spotsLeft != null && event.spotsLeft > 0 && event.spotsLeft <= 30 && (
            <span className="rounded-full bg-saffron/15 px-3 py-1 text-[13px] font-semibold text-saffron-soft">{event.spotsLeft} spots left</span>
          )}
        </div>
        <h3 className={`mt-4 font-display font-bold leading-[1.08] tracking-[-0.025em] text-snow ${featured ? "text-[clamp(1.8rem,3.6vw,2.8rem)]" : "text-2xl"}`}>
          <Link to={`/events/${slug}`} className="after:absolute after:inset-0 after:z-0 focus-visible:outline-offset-8">{event.title}</Link>
        </h3>
        <p className="mt-3 line-clamp-3 max-w-[58ch] text-base leading-relaxed text-mist">{event.description}</p>

        <dl className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-mist">
          <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-haze" /><dd>{event.time}</dd></div>
          <div className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0 text-haze" /><dd className="line-clamp-1">{event.venue}</dd></div>
        </dl>

        {featured && <div className="mt-6"><Countdown event={event} /></div>}

        <div className="relative z-10 mt-7 flex flex-wrap gap-3">
          {reg.open ? (
            event.externalLink
              ? <Button href={event.externalLink} variant="saffron">Register</Button>
              : <Button variant="saffron" onClick={() => onRegister(event)}>Register</Button>
          ) : (
            <span className="inline-flex h-11 items-center rounded-full border border-white/10 px-6 text-sm font-semibold text-haze">{reg.label}</span>
          )}
          <Button to={`/events/${slug}`} variant="ghost">Details</Button>
          <button onClick={() => downloadICS(event)} className="flex h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-mist transition hover:text-snow" aria-label={`Add ${event.title} to your calendar`}>
            <CalendarPlus className="h-[18px] w-[18px]" /> Add to calendar
          </button>
        </div>
      </div>

      {/* perforation: dashed line with a notch bitten out at each end */}
      <div aria-hidden className="relative h-0 w-full md:h-auto md:w-0 md:self-stretch">
        <span className="absolute inset-x-6 top-0 border-t-2 border-dashed border-white/15 md:inset-x-auto md:inset-y-6 md:left-0 md:border-l-2 md:border-t-0" />
        <span className={`${notch} left-0 top-0 -translate-x-1/2 -translate-y-1/2`} />
        <span className={`${notch} right-0 top-0 translate-x-1/2 -translate-y-1/2 md:left-0 md:right-auto md:top-auto md:bottom-0 md:-translate-x-1/2 md:translate-y-1/2`} />
      </div>
      <div className="flex items-center gap-5 p-6 md:w-44 md:flex-col md:justify-center md:gap-1 md:p-8 md:text-center">
        <div className={`numeral text-[4.2rem] leading-none md:text-[5rem] ${hue.text}`}>{p.day}</div>
        <div>
          <div className="font-display text-xl font-semibold text-snow">{p.month} {p.year}</div>
          <div className="text-sm text-mist">{p.weekday}</div>
        </div>
      </div>
    </article>
  );
}

/** Past events: plain rows. They are an archive, not an advert. */
export function PastRow({ event }: { event: EventItem }) {
  const p = eventParts(event);
  return (
    <li>
      <Link to={`/events/${eventSlug(event)}`} className="group grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-5 transition-colors hover:bg-white/[0.025] sm:grid-cols-[6rem_1fr_9rem_auto] sm:gap-6 sm:px-3">
        <div>
          <div className="numeral text-3xl leading-none text-snow sm:text-4xl">{p.day}</div>
          <div className="mt-1 text-sm text-haze">{p.month} {p.year}</div>
        </div>
        <div className="min-w-0">
          <h3 className="truncate font-display text-lg font-semibold text-snow sm:text-xl">{event.title}</h3>
          <p className="mt-0.5 line-clamp-1 text-[15px] text-mist">{event.venue}</p>
        </div>
        <div className="hidden sm:block"><CategoryPill e={event} /></div>
        <ArrowUpRight className="h-5 w-5 text-haze transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sky" />
      </Link>
    </li>
  );
}
