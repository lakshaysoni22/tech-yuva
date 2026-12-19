import type { EventItem, GalleryItem } from "../types";
import { GALLERY_ITEMS, PAST_EVENTS, UPCOMING_EVENTS } from "../data";

/* ─── Site constants ───────────────────────────────────────── */
export const SITE = {
  name: "Tech Yuva",
  url: "https://www.techyuva.org",
  tagline: "Where Youth Meet to Build Future Tech",
  email: "techyuva.org@gmail.com",
  whatsapp: "https://chat.whatsapp.com/EARK4FcxQn0EW987zH9I08",
  instagram: "https://www.instagram.com/techyuva_/",
  linkedin: "https://www.linkedin.com/in/techyuva/",
  github: "https://github.com/TechYuva-Org",
  joinForm:
    "https://docs.google.com/forms/d/e/1FAIpQLSeZIONKiI5Ou2O2WGwNu94AU36U0i1weiMRWlShY6u8rU3VfQ/viewform?pli=1",
  partnerForm: "https://forms.gle/RxyjcnHoYebZxh5JA",
  sponsorForm: "https://forms.gle/CGjvKzWTDgrVy7G4A",
  location: "Delhi-NCR, India",
} as const;

export const NAV_LINKS = [
  { id: "mission", label: "Mission" },
  { id: "programs", label: "Programs" },
  { id: "journey", label: "Journey" },
  { id: "events", label: "Events" },
  { id: "gallery", label: "Gallery" },
  { id: "faq", label: "FAQ" },
] as const;

/* ─── CMS helpers ──────────────────────────────────────────── */
export function parseJSON<T>(value: unknown, fallback: T): T {
  if (value == null) return fallback;
  if (typeof value !== "string") return value as T;
  try { return JSON.parse(value) as T; } catch { return fallback; }
}

/* ─── Events ───────────────────────────────────────────────── */
const IST = "+05:30";

const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const eventSlug = (e: EventItem) => e.metadata?.slug || slugify(e.title) || e.id;

function parseTimes(time: string): { start: [number, number] | null; end: [number, number] | null } {
  const re = /(\d{1,2})(?::(\d{2}))?\s*(AM|PM)/gi;
  const hits: [number, number][] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(time || "")) && hits.length < 2) {
    let h = parseInt(m[1], 10) % 12;
    if (m[3].toUpperCase() === "PM") h += 12;
    hits.push([h, m[2] ? parseInt(m[2], 10) : 0]);
  }
  return { start: hits[0] ?? null, end: hits[1] ?? null };
}

const two = (n: number) => String(n).padStart(2, "0");

/** Start instant of an event in IST. Falls back to 9:00 when no clock time is given. */
export function eventStart(e: EventItem): Date | null {
  if (!e.date || !/^\d{4}-\d{2}-\d{2}/.test(e.date)) return null;
  const { start } = parseTimes(e.time);
  const [h, m] = start ?? [9, 0];
  const d = new Date(`${e.date.slice(0, 10)}T${two(h)}:${two(m)}:00${IST}`);
  return isNaN(d.getTime()) ? null : d;
}

export function eventEnd(e: EventItem): Date | null {
  const s = eventStart(e);
  if (!s) return null;
  const { end } = parseTimes(e.time);
  if (end) {
    const d = new Date(`${e.date.slice(0, 10)}T${two(end[0])}:${two(end[1])}:00${IST}`);
    if (d > s) return d;
  }
  return new Date(s.getTime() + 2 * 60 * 60 * 1000);
}

const HIDDEN = new Set(["draft", "cancelled"]);

export function isPastEvent(e: EventItem, now = new Date()): boolean {
  if (e.status === "past" || e.status === "completed") return true;
  const end = eventEnd(e);
  if (!end) return false;
  // keep an event "upcoming" through the end of its final day
  const endOfDay = new Date(end);
  endOfDay.setHours(23, 59, 59, 999);
  return endOfDay < now;
}

export function splitEvents(all: EventItem[], now = new Date()) {
  const visible = all.filter((e) => !HIDDEN.has(e.status));
  const upcoming = visible
    .filter((e) => !isPastEvent(e, now))
    .sort((a, b) => (eventStart(a)?.getTime() ?? 0) - (eventStart(b)?.getTime() ?? 0));
  const past = visible
    .filter((e) => isPastEvent(e, now))
    .sort((a, b) => (eventStart(b)?.getTime() ?? 0) - (eventStart(a)?.getTime() ?? 0));
  return { upcoming, past };
}

/** Used only when the database is unreachable or empty. */
export const FALLBACK_EVENTS: EventItem[] = [...UPCOMING_EVENTS, ...PAST_EVENTS];

export function formatEventDate(e: EventItem, opts: Intl.DateTimeFormatOptions = {}) {
  const d = eventStart(e);
  if (!d) return e.rawDate || e.date;
  return new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric", ...opts }).format(d);
}

export const eventParts = (e: EventItem) => {
  const d = eventStart(e);
  if (!d) return { day: "—", month: "", weekday: "", year: "" };
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", ...o }).format(d);
  return { day: f({ day: "numeric" }), month: f({ month: "short" }), weekday: f({ weekday: "long" }), year: f({ year: "numeric" }) };
};

export const CATEGORY_LABEL: Record<string, string> = {
  hackathon: "Hackathon", workshop: "Workshop", talk: "Talk",
  bootcamp: "Bootcamp", startup: "Startup", other: "Event",
};

/** Per-category accent, drawn from the logo's three hues */
export const CATEGORY_HUE: Record<string, "blue" | "saffron" | "leaf"> = {
  hackathon: "saffron", workshop: "blue", talk: "blue", bootcamp: "leaf", startup: "saffron", other: "blue",
};

/* ─── Calendar export (.ics) ───────────────────────────────── */
const icsStamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsEscape = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

export function downloadICS(e: EventItem) {
  const start = eventStart(e);
  const end = eventEnd(e);
  if (!start || !end) return false;
  const url = `${SITE.url}/events/${eventSlug(e)}`;
  const body = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Tech Yuva//Events//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${e.id}@techyuva.org`,
    `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:${icsEscape(e.title)}`,
    `DESCRIPTION:${icsEscape(`${e.description}\n\n${url}`)}`,
    `LOCATION:${icsEscape(e.venue || "")}`,
    `URL:${url}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  const blob = new Blob([body], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${eventSlug(e)}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  return true;
}

export function googleCalendarUrl(e: EventItem) {
  const s = eventStart(e), en = eventEnd(e);
  if (!s || !en) return null;
  const p = new URLSearchParams({
    action: "TEMPLATE", text: e.title,
    dates: `${icsStamp(s)}/${icsStamp(en)}`,
    details: `${e.description}\n\n${SITE.url}/events/${eventSlug(e)}`,
    location: e.venue || "",
  });
  return `https://calendar.google.com/calendar/render?${p.toString()}`;
}

/* ─── Gallery ──────────────────────────────────────────────── */
export interface Moment {
  id: string; src: string; title: string; event: string; caption: string;
  stat?: { label: string; value: string }; ratio: "portrait" | "landscape";
}

const PORTRAIT = new Set(["gallery-1", "gallery-3", "gallery-7", "gallery-8", "gallery-15"]);

export function toMoments(items: GalleryItem[] | undefined): Moment[] {
  const source = (items && items.length ? items : GALLERY_ITEMS).filter((g) => g.mediaType !== "video" && g.mediaUrl && !g.mediaUrl.includes("unsplash.com"));
  const list = source.length ? source : GALLERY_ITEMS;
  return list.map((g) => {
    const key = g.mediaUrl.split("/").pop()?.replace(/\.\w+$/, "") ?? "";
    return {
      id: g.id, src: g.mediaUrl, title: g.title, event: g.event, caption: g.highlightText,
      stat: g.statValue ? { label: g.statLabel, value: g.statValue } : undefined,
      ratio: PORTRAIT.has(key) ? "portrait" : "landscape",
    };
  });
}

/* ─── Copy (used when the CMS has nothing to say) ──────────── */
export const DEFAULT_STATS = [
  { value: "500+", label: "Active members" },
  { value: "20+", label: "Events hosted" },
  { value: "1000+", label: "Builders reached" },
  { value: "45+", label: "Students on the Paytm campus visit" },
];

export const PILLARS = [
  { title: "Learn by building", body: "Workshops are hands-on from the first minute. You leave with something running, not a page of notes.", hue: "blue" as const },
  { title: "Meet people who ship", body: "Engineers, forensic experts and founders come to our sessions. You get to ask them anything.", hue: "saffron" as const },
  { title: "Run by students", body: "Members plan the events, host the sessions and lead the teams. Everything here is student-led.", hue: "leaf" as const },
];

export const PROGRAMS_FALLBACK = [
  { id: "p1", title: "Hackathons", description: "Overnight sprints where teams go from idea to a working product, and we also partner with other communities on their flagships, like DROP HACK'26.", icon: "code", badge: "Flagship" },
  { id: "p2", title: "Hands-on workshops", description: "Small-room sessions on cybersecurity, AI and web development, led by practitioners.", icon: "terminal", badge: "Core" },
  { id: "p3", title: "Industry visits", description: "Walk into real engineering floors. Our delegation visited the Paytm campus for talks and Q&A with the teams.", icon: "building", badge: "On site" },
  { id: "p4", title: "Tech talks", description: "Conversations with people working in security, product and engineering.", icon: "presentation", badge: "" },
  { id: "p5", title: "AI bootcamps", description: "Build real applications with modern AI tools, step by step.", icon: "cpu", badge: "" },
  { id: "p6", title: "Pitch nights", description: "Take an idea in front of mentors and get honest feedback before you build further.", icon: "award", badge: "" },
];

export const JOURNEY = [
  { step: "Learn", where: "Workshops", body: "Start with a hands-on session. Pick up a tool, a stack or a way of thinking, with a mentor in the room.", hue: "blue" as const },
  { step: "Build", where: "Hackathons", body: "Team up and ship something real in a single sprint. Deadlines make the learning stick.", hue: "saffron" as const },
  { step: "Pitch", where: "Pitch nights", body: "Show what you made to mentors and peers. Get feedback sharp enough to act on.", hue: "leaf" as const },
  { step: "Lead", where: "Core team", body: "Run a session, host a visit or mentor the next batch. This is how members become the community.", hue: "blue" as const },
];

export const FAQ = [
  { q: "Who can join Tech Yuva?", a: "Any student who wants to learn and build. Beginners are welcome. We care about showing up and making things, not which branch or year you are in." },
  { q: "Does it cost anything to join?", a: "No. Joining the community is free, and most of our workshops are sponsored by partners. If an event ever has a fee, it is stated clearly on its page." },
  { q: "How do I join?", a: "Join the WhatsApp community for announcements, then fill in the short application form. Both are one click from the join section on this page." },
  { q: "How do I register for an event?", a: "Open the event page and use its registration button. Some events register through a form, others directly on this site with your name and email." },
  { q: "Do I get a certificate?", a: "Yes. When an event is marked complete and your attendance is recorded, a certificate with a verification code appears in your member portal. Anyone can check it from the verify tool." },
  { q: "We are a company or college. Can we work with you?", a: "Yes. Use the community partner form for workshops and collaborations, or the sponsor form to back an event. You can also write to techyuva.org@gmail.com." },
];

export { PAST_EVENTS, UPCOMING_EVENTS };

/** Return the matching local WebP path for bundled/optimized images, or null for external/unsupported URLs. */
export function webpSrc(url?: string | null): string | null {
  if (!url) return null;
  if (/^\/Images\/gallery-\d+\.jpe?g$/i.test(url)) return url.replace(/\.jpe?g$/i, ".webp");
  if (/^\/(founder-photo|cyber-defense-poster|vikas-kumar)\.jpe?g$/i.test(url)) return url.replace(/\.jpe?g$/i, ".webp");
  return null;
}

/** CMS copy was often saved in ALL CAPS. Show it in sentence case. */
export function sentence(s?: string | null): string {
  if (!s) return "";
  const t = s.trim();
  if (t.length > 3 && t === t.toUpperCase() && /[A-Z]/.test(t)) {
    const lower = t.toLowerCase();
    return lower.charAt(0).toUpperCase() + lower.slice(1);
  }
  return t;
}

/** Remove leading emoji from CMS strings so type stays consistent. */
export const stripEmoji = (s: string) => s.replace(/^[\p{Extended_Pictographic}️‍\s]+/u, "").trim();
