import React from "react";
import { ArrowUpRight, CalendarClock } from "lucide-react";
import SectionHead from "../ui/SectionHead";
import Button from "../ui/Button";
import { Link } from "../../lib/router";
import { PastRow, TicketCard } from "../events/EventParts";
import { SITE } from "../../lib/content";
import type { EventItem } from "../../types";

interface Props {
  upcoming: EventItem[];
  past: EventItem[];
  onRegister: (e: EventItem) => void;
  loading?: boolean;
}

export default function EventsSection({ upcoming, past, onRegister, loading }: Props) {
  const [featured, ...rest] = upcoming;

  return (
    <section id="events" className="mx-auto max-w-7xl px-5 pt-32 sm:px-8 lg:pt-44">
      <SectionHead
        label="Events" hue="saffron"
        title={upcoming.length ? "Save a seat." : "Nothing on the calendar yet."}
        lead={upcoming.length
          ? "Registration is free for members. Every event page has the full schedule, venue and a calendar file."
          : "Our next event is being planned. Join the WhatsApp community and you will hear about it the day it opens."}
        action={
          <Button to="/events" variant="ghost">All events</Button>
        }
      />

      <div className="mt-14 space-y-5">
        {loading && !featured && <div className="h-64 animate-pulse rounded-3xl bg-ink-850" aria-label="Loading events" />}

        {featured && <TicketCard event={featured} onRegister={onRegister} featured />}
        {rest.slice(0, 3).map((e) => <TicketCard key={e.id} event={e} onRegister={onRegister} />)}

        {!loading && !featured && (
          <div className="relative overflow-hidden rounded-3xl border border-dashed border-white/15 p-8 sm:p-12">
            <CalendarClock aria-hidden className="absolute -right-6 -top-6 h-48 w-48 text-white/[0.04]" strokeWidth={1} />
            <h3 className="relative max-w-md font-display text-2xl font-bold text-snow">Be first to know.</h3>
            <p className="relative mt-2 max-w-[52ch] text-mist">Dates, venues and registration links go to the WhatsApp community first. You can also add a workshop idea to your application and we will plan around it.</p>
            <div className="relative mt-6 flex flex-wrap gap-3">
              <Button href={SITE.whatsapp} variant="saffron">Join on WhatsApp</Button>
              <Button href={SITE.partnerForm} variant="ghost">Host a session with us</Button>
            </div>
          </div>
        )}
      </div>

      {past.length > 0 && (
        <div className="mt-16">
          <div className="flex items-end justify-between gap-4 border-b border-white/10 pb-4">
            <h3 className="font-display text-2xl font-bold text-snow">Past events</h3>
            <Link to="/events#archive" className="group flex items-center gap-1 text-[15px] font-semibold text-mist transition hover:text-snow">
              Full archive <ArrowUpRight className="h-4 w-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
          <ul className="divide-y divide-white/10">
            {past.slice(0, 4).map((e) => <PastRow key={e.id} event={e} />)}
          </ul>
        </div>
      )}
    </section>
  );
}
