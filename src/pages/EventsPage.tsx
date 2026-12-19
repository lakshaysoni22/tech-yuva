import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PastRow, TicketCard } from "../components/events/EventParts";
import Button from "../components/ui/Button";
import { useEvents } from "../lib/queries";
import { CATEGORY_LABEL, SITE } from "../lib/content";
import { useDocumentMeta } from "../hooks";
import type { EventItem } from "../types";

export default function EventsPage({ onRegister }: { onRegister: (e: EventItem) => void }) {
  useDocumentMeta("Events | Tech Yuva", "Upcoming and past Tech Yuva hackathons, workshops, talks and campus visits.");
  const { upcoming, past, isLoading } = useEvents();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<string>("all");

  const cats = useMemo(() => {
    const set = new Set([...upcoming, ...past].map((e) => e.category));
    return ["all", ...Array.from(set)];
  }, [upcoming, past]);

  const match = (e: EventItem) => {
    if (cat !== "all" && e.category !== cat) return false;
    const s = q.trim().toLowerCase();
    if (!s) return true;
    return [e.title, e.description, e.venue, ...(e.tags ?? [])].join(" ").toLowerCase().includes(s);
  };
  const up = upcoming.filter(match);
  const pa = past.filter(match);

  return (
    <main className="mx-auto max-w-5xl px-5 pb-10 pt-36 sm:px-8">
      <header>
        <h1 className="font-display text-[clamp(2.6rem,7vw,5rem)] font-bold leading-none tracking-[-0.035em] text-snow" style={{ fontVariationSettings: '"wdth" 88' }}>Events</h1>
        <p className="mt-5 max-w-[54ch] text-lg leading-relaxed text-mist">Workshops, hackathons, talks and campus visits. Upcoming events are first; the archive is below.</p>
      </header>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-haze" />
          <label htmlFor="ev-search" className="sr-only">Search events</label>
          <input id="ev-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by title, topic or venue"
                 className="h-12 w-full rounded-full border border-white/15 bg-ink-900/70 pl-11 pr-5 text-snow placeholder:text-haze/70 focus:border-sky/70 focus:outline-none" />
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by type">
          {cats.map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
                    className={`h-10 rounded-full border px-4 text-sm font-semibold transition ${cat === c ? "border-saffron/60 bg-saffron/15 text-saffron-soft" : "border-white/15 text-mist hover:border-white/40 hover:text-snow"}`}>
              {c === "all" ? "All" : CATEGORY_LABEL[c] ?? c}
            </button>
          ))}
        </div>
      </div>

      <section aria-labelledby="up-h" className="mt-14">
        <h2 id="up-h" className="font-display text-2xl font-bold text-snow">Upcoming</h2>
        <div className="mt-6 space-y-5">
          {isLoading && !up.length && <div className="h-56 animate-pulse rounded-3xl bg-ink-850" />}
          {up.map((e, i) => <TicketCard key={e.id} event={e} onRegister={onRegister} featured={i === 0} />)}
          {!isLoading && !up.length && (
            <div className="rounded-3xl border border-dashed border-white/15 p-8 sm:p-10">
              <p className="font-display text-xl font-semibold text-snow">{upcoming.length ? "No upcoming events match your search." : "No events are scheduled right now."}</p>
              <p className="mt-2 max-w-[52ch] text-mist">{upcoming.length ? "Clear the filters to see everything." : "Dates are shared on WhatsApp first, usually a few weeks ahead."}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                {upcoming.length
                  ? <Button variant="ghost" onClick={() => { setQ(""); setCat("all"); }}>Clear filters</Button>
                  : <Button href={SITE.whatsapp} variant="saffron">Join on WhatsApp</Button>}
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="archive" aria-labelledby="pa-h" className="mt-20 scroll-mt-28">
        <div className="flex items-end justify-between border-b border-white/10 pb-4">
          <h2 id="pa-h" className="font-display text-2xl font-bold text-snow">Archive</h2>
          <span className="numeral text-sm text-haze">{pa.length} {pa.length === 1 ? "event" : "events"}</span>
        </div>
        {pa.length ? <ul className="divide-y divide-white/10">{pa.map((e) => <PastRow key={e.id} event={e} />)}</ul>
          : <p className="py-8 text-mist">{past.length ? "No past events match your search." : "Past events will be listed here."}</p>}
      </section>
    </main>
  );
}
