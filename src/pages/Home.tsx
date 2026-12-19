import React from "react";
import Announcement from "../components/layout/Announcement";
import Hero from "../components/sections/Hero";
import Ticker from "../components/sections/Ticker";
import Stats from "../components/sections/Stats";
import Mission from "../components/sections/Mission";
import Programs from "../components/sections/Programs";
import Journey from "../components/sections/Journey";
import Founder from "../components/sections/Founder";
import EventsSection from "../components/sections/EventsSection";
import Gallery from "../components/sections/Gallery";
import Voices from "../components/sections/Voices";
import FaqVerify from "../components/sections/FaqVerify";
import Join from "../components/sections/Join";
import TraceRail from "../components/layout/TraceRail";
import { useCms, useEvents } from "../lib/queries";
import { useDocumentMeta } from "../hooks";
import type { EventItem } from "../types";

interface Props { onRegister: (e: EventItem) => void; onWatch: () => void }

export default function Home({ onRegister, onWatch }: Props) {
  const { data: cms } = useCms();
  const { upcoming, past, isLoading } = useEvents();
  useDocumentMeta("Tech Yuva | Student tech community in Delhi-NCR", "Tech Yuva is a student-led tech community in Delhi-NCR. Hackathons, hands-on workshops and industry visits that turn learners into builders.");

  return (
    <>
      <TraceRail />
      <Announcement items={cms?.announcements} />
      <Hero hero={cms?.heroContent} next={upcoming[0] ?? null} onWatch={onWatch} />
      <Ticker />
      <Stats hero={cms?.heroContent} />
      <Mission about={cms?.aboutCards} hero={cms?.heroContent} />
      <Programs items={cms?.offerings} />
      <Journey />
      <Founder cms={cms?.founderContent} />
      <EventsSection upcoming={upcoming} past={past} onRegister={onRegister} loading={isLoading} />
      <Gallery items={cms?.gallery} />
      <Voices testimonials={cms?.testimonials} sponsors={cms?.sponsors} />
      <FaqVerify />
      <Join />
    </>
  );
}
