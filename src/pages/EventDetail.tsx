import React, { useMemo, useState } from "react";
import { ArrowLeft, CalendarPlus, Check, Clock, Link2, MapPin, Share2, ZoomIn } from "lucide-react";
import { Link } from "../lib/router";
import Button from "../components/ui/Button";
import Lightbox from "../components/sections/Lightbox";
import { CategoryPill, Countdown, registrationState } from "../components/events/EventParts";
import NotFound from "./NotFound";
import { useEvents } from "../lib/queries";
import {
  SITE, downloadICS, eventEnd, eventParts, eventSlug, eventStart, googleCalendarUrl, isPastEvent, webpSrc,
} from "../lib/content";
import { copyText, useDocumentMeta, useJsonLd } from "../hooks";
import { useToast } from "../components/ui/Toast";
import type { EventItem } from "../types";

interface Props { slug: string; onRegister: (e: EventItem) => void }

export default function EventDetail({ slug, onRegister }: Props) {
  const { events, isLoading } = useEvents();
  const event = useMemo(() => events.find((e) => eventSlug(e) === slug || e.id === slug), [events, slug]);

  if (!event) {
    return isLoading
      ? <main className="mx-auto max-w-5xl px-5 pt-40 sm:px-8"><div className="h-96 animate-pulse rounded-3xl bg-ink-850" aria-label="Loading event" /></main>
      : <NotFound />;
  }
  return <Detail event={event} onRegister={onRegister} />;
}

function Detail({ event, onRegister }: { event: EventItem; onRegister: (e: EventItem) => void }) {
  const toast = useToast();
  const [poster, setPoster] = useState<number | null>(null);
  const past = isPastEvent(event);
  const p = eventParts(event);
  const reg = registrationState(event);
  const meta = event.metadata ?? {};
  const speaker = meta.speaker;
  const url = `${SITE.url}/events/${eventSlug(event)}`;
  const gcal = googleCalendarUrl(event);

  useDocumentMeta(`${event.title} | Tech Yuva`, event.description);

  const start = eventStart(event), end = eventEnd(event);
  useJsonLd("ld-event", start && end ? {
    "@context": "https://schema.org", "@type": "Event", name: event.title, description: event.description,
    startDate: start.toISOString(), endDate: end.toISOString(),
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: { "@type": "Place", name: event.venue, address: event.venue },
    image: event.image ? [`${SITE.url}${event.image}`] : undefined,
    organizer: { "@type": "Organization", name: "Tech Yuva", url: SITE.url },
    url,
  } : null);

  const share = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: event.title, text: event.description, url }); return; }
    } catch { return; /* user dismissed the sheet */ }
    toast((await copyText(url)) ? "Link copied" : "Could not copy the link", "ok");
  };

  const moment = event.image ? [{ id: event.id, src: event.image, title: event.title, event: "Event poster", caption: "", ratio: "portrait" as const }] : [];

  return (
    <main className="mx-auto max-w-6xl px-5 pb-10 pt-32 sm:px-8">
      <div className="flex items-center justify-between gap-4">
        <Link to="/events" className="group inline-flex items-center gap-2 text-[15px] font-medium text-mist transition hover:text-snow">
          <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" /> All events
        </Link>
        <button onClick={share} className="inline-flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-sm font-semibold text-mist transition hover:border-white/40 hover:text-snow">
          <Share2 className="h-4 w-4" /> Share
        </button>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-12 lg:gap-14">
        {event.image && (
          <div className="lg:col-span-5">
            <button onClick={() => setPoster(0)} aria-label="View the poster full size" className="group relative block w-full overflow-hidden rounded-3xl border border-white/10 bg-ink-850 p-3 transition hover:border-sky/50">
              <picture className="block w-full">
                {webpSrc(event.image) && <source srcSet={webpSrc(event.image)!} type="image/webp" />}
                <img src={event.image} alt={`${event.title} poster`} decoding="async" className="mx-auto max-h-[640px] w-full rounded-2xl object-contain" />
              </picture>
              <span className="absolute bottom-6 right-6 flex items-center gap-1.5 rounded-full bg-ink-950/85 px-3 py-1.5 text-[13px] font-semibold text-snow opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-visible:opacity-100">
                <ZoomIn className="h-3.5 w-3.5" /> Full size
              </span>
            </button>
          </div>
        )}

        <div className={event.image ? "lg:col-span-7" : "lg:col-span-12"}>
          <div className="flex flex-wrap items-center gap-2">
            <CategoryPill e={event} />
            <span className={`rounded-full border px-3 py-1 text-[13px] font-semibold ${past ? "border-white/15 text-haze" : "border-leaf/40 bg-leaf/10 text-leaf-soft"}`}>{past ? "Completed" : "Upcoming"}</span>
          </div>
          <h1 className="mt-5 font-display text-[clamp(2.2rem,5vw,3.8rem)] font-bold leading-[1.02] tracking-[-0.03em] text-snow">{event.title}</h1>
          {meta.tagline && <p className="mt-3 font-display text-lg font-medium text-sky">{meta.tagline}</p>}
          <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-mist">{event.description}</p>

          <dl className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-5">
              <dt className="text-sm text-haze">Date</dt>
              <dd className="mt-1 font-display text-xl font-semibold text-snow">{p.day} {p.month} {p.year}</dd>
              <dd className="text-[15px] text-mist">{p.weekday}</dd>
            </div>
            <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-5">
              <dt className="flex items-center gap-1.5 text-sm text-haze"><Clock className="h-3.5 w-3.5" /> Time</dt>
              <dd className="mt-1 font-display text-xl font-semibold text-snow">{event.time}</dd>
              <dd className="text-[15px] text-mist">India Standard Time</dd>
            </div>
            <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-5 sm:col-span-2">
              <dt className="flex items-center gap-1.5 text-sm text-haze"><MapPin className="h-3.5 w-3.5" /> Venue</dt>
              <dd className="mt-1 text-lg font-semibold text-snow">{event.venue}</dd>
              <dd className="mt-1">
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue)}`} target="_blank" rel="noopener noreferrer" className="text-[15px] text-sky underline-offset-4 hover:underline">Open in Maps</a>
              </dd>
            </div>
          </dl>

          {!past && <div className="mt-7"><p className="mb-2.5 text-sm text-haze">Starts in</p><Countdown event={event} size="lg" /></div>}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            {past ? (
              <span className="inline-flex h-12 items-center rounded-full border border-white/10 px-6 font-semibold text-haze">{meta.registrationMessage || "This event has ended"}</span>
            ) : reg.open ? (
              event.externalLink
                ? <Button href={event.externalLink} variant="saffron" size="lg" magnetic>Register for this event</Button>
                : <Button variant="saffron" size="lg" magnetic onClick={() => onRegister(event)}>Register for this event</Button>
            ) : (
              <span className="inline-flex h-12 items-center rounded-full border border-white/10 px-6 font-semibold text-haze">{reg.label}</span>
            )}
            {!past && start && (
              <>
                <Button variant="ghost" size="lg" onClick={() => downloadICS(event)}><CalendarPlus className="h-5 w-5" /> Add to calendar</Button>
                {gcal && <Button href={gcal} variant="quiet" size="lg">Google Calendar</Button>}
              </>
            )}
          </div>

          {event.tags?.length > 0 && (
            <ul className="mt-8 flex flex-wrap gap-2">
              {event.tags.map((t) => <li key={t} className="rounded-full bg-white/[0.05] px-3 py-1 text-sm text-mist">{t}</li>)}
            </ul>
          )}
        </div>
      </div>

      {(speaker || (meta.highlights && meta.highlights.length > 0)) && (
        <div className="mt-20 grid gap-12 lg:grid-cols-12 lg:gap-14">
          {speaker && (
            <section aria-labelledby="sp-h" className="lg:col-span-5">
              <h2 id="sp-h" className="font-display text-2xl font-bold text-snow">Guest speaker</h2>
              <div className="mt-5 flex items-center gap-5 rounded-3xl border border-white/10 bg-ink-900/70 p-6">
                {speaker.photo
                  ? (
                    <picture className="shrink-0">
                      {webpSrc(speaker.photo) && <source srcSet={webpSrc(speaker.photo)!} type="image/webp" />}
                      <img src={speaker.photo} alt={speaker.name} loading="lazy" decoding="async" width={96} height={96} className="h-24 w-24 shrink-0 rounded-2xl object-cover" />
                    </picture>
                  )
                  : <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-blue/15 font-display text-3xl font-bold text-sky">{speaker.name.charAt(0)}</span>}
                <div>
                  <p className="font-display text-xl font-bold text-snow">{speaker.name}</p>
                  <ul className="mt-2 space-y-1 text-[15px] text-mist">{speaker.designation?.map((d) => <li key={d}>{d}</li>)}</ul>
                </div>
              </div>
            </section>
          )}
          {meta.highlights && meta.highlights.length > 0 && (
            <section aria-labelledby="hl-h" className={speaker ? "lg:col-span-7" : "lg:col-span-12"}>
              <h2 id="hl-h" className="font-display text-2xl font-bold text-snow">What you will take away</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {meta.highlights.map((h) => (
                  <li key={h} className="flex gap-3 rounded-2xl border border-white/10 bg-ink-900/70 p-5 text-snow">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-leaf" /> <span className="leading-snug">{h}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}

      {meta.closingMessage && (
        <blockquote className="mx-auto mt-20 max-w-3xl text-center font-display text-[clamp(1.6rem,3.4vw,2.4rem)] font-semibold leading-snug tracking-[-0.02em] text-snow">
          “{meta.closingMessage}”
        </blockquote>
      )}

      <p className="mt-16 flex items-center justify-center gap-2 text-sm text-haze"><Link2 className="h-4 w-4" /> {url.replace("https://", "")}</p>
      {moment.length > 0 && <Lightbox items={moment} index={poster} onIndex={setPoster} />}
    </main>
  );
}
