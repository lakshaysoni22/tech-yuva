import React, { useEffect, useState } from "react";
import { BadgeCheck, CalendarPlus } from "lucide-react";
import Modal from "./ui/Modal";
import Button from "./ui/Button";
import { downloadICS, eventParts } from "../lib/content";
import type { EventItem } from "../types";

interface Props {
  event: EventItem | null;
  isOpen: boolean;
  onClose: () => void;
  currentUser?: { id: string; name: string; email: string; github: string; role: string } | null;
  onSuccess?: () => void;
}

const field = "h-12 w-full rounded-xl border border-white/15 bg-ink-950/60 px-4 text-snow placeholder:text-haze/70 focus:border-sky/70 focus:outline-none";
const FOCUS = [
  ["AI and machine learning", "AI and machine learning"],
  ["Web and apps", "Web and apps"],
  ["Cybersecurity", "Cybersecurity"],
  ["Startups and product", "Startups and product"],
];

export default function EventRegisterModal({ event, isOpen, onClose, currentUser, onSuccess }: Props) {
  const [form, setForm] = useState({ name: "", email: "", github: "", teamSize: "1", focus: FOCUS[0][0] });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ticket, setTicket] = useState("");

  // Fresh form each time the dialog opens, prefilled for signed-in members.
  useEffect(() => {
    if (!isOpen) return;
    setForm({ name: currentUser?.name ?? "", email: currentUser?.email ?? "", github: currentUser?.github ?? "", teamSize: "1", focus: FOCUS[0][0] });
    setTicket(""); setError("");
  }, [isOpen, event?.id, currentUser?.id]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event || busy) return;
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id,
          userId: currentUser?.id || null,
          name: form.name.trim(), email: form.email.trim(), github: form.github.trim().replace(/^@/, ""),
          teamSize: form.teamSize,
          ...(event.category === "hackathon" ? { techFocus: form.focus } : {}),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error || "Registration did not go through. Try again.");
      setTicket(String(json.registration?.id ?? "").toUpperCase());
      onSuccess?.();
    } catch (err: any) {
      setError(err.message || "Network error. Check your connection and try again.");
    } finally { setBusy(false); }
  };

  const p = event ? eventParts(event) : null;
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [k]: e.target.value });

  return (
    <Modal open={isOpen && !!event} onClose={onClose} title={ticket ? "You are registered" : "Register for this event"} width="max-w-lg">
      {event && !ticket && (
        <form onSubmit={submit} className="space-y-4">
          <p className="-mt-2 text-mist"><span className="font-semibold text-snow">{event.title}</span>{p ? `, ${p.day} ${p.month}` : ""}</p>
          {error && <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 p-3.5 text-[15px] text-red-100">{error}</p>}

          <label className="block"><span className="mb-1.5 block text-sm font-medium text-mist">Full name</span>
            <input className={field} required autoComplete="name" value={form.name} onChange={set("name")} placeholder="Your name" data-autofocus /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-mist">Email</span>
            <input className={field} required type="email" autoComplete="email" value={form.email} onChange={set("email")} placeholder="you@college.edu" /></label>
          <label className="block"><span className="mb-1.5 block text-sm font-medium text-mist">GitHub username</span>
            <input className={field} required autoComplete="off" value={form.github} onChange={set("github")} placeholder="octocat" /></label>

          {event.category === "hackathon" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block"><span className="mb-1.5 block text-sm font-medium text-mist">Team size</span>
                <select className={field} value={form.teamSize} onChange={set("teamSize")}>
                  <option value="1">Solo</option><option value="2">2 people</option><option value="3">3 people</option><option value="4">4 people</option>
                </select></label>
              <label className="block"><span className="mb-1.5 block text-sm font-medium text-mist">Focus area</span>
                <select className={field} value={form.focus} onChange={set("focus")}>{FOCUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
            <Button variant="quiet" onClick={onClose}>Cancel</Button>
            <Button variant="saffron" type="submit" disabled={busy}>{busy ? "Registering" : "Confirm registration"}</Button>
          </div>
        </form>
      )}

      {event && ticket && (
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-leaf/15 text-leaf"><BadgeCheck className="h-7 w-7" /></span>
          <p className="mt-4 text-lg text-mist">You are in for <span className="font-semibold text-snow">{event.title}</span>.</p>

          <div className="relative mx-auto mt-6 max-w-sm rounded-2xl border border-white/10 bg-gradient-to-br from-ink-850 to-ink-800 p-5 text-left">
            <p className="text-sm text-haze">Registration ID</p>
            <p className="numeral mt-1 break-all text-lg text-snow">{ticket}</p>
            <div className="my-4 border-t border-dashed border-white/15" />
            <dl className="grid grid-cols-2 gap-3 text-[15px]">
              <div><dt className="text-sm text-haze">Name</dt><dd className="truncate text-snow">{form.name}</dd></div>
              <div><dt className="text-sm text-haze">When</dt><dd className="text-snow">{p?.day} {p?.month}, {event.time}</dd></div>
              <div className="col-span-2"><dt className="text-sm text-haze">Where</dt><dd className="text-snow">{event.venue}</dd></div>
            </dl>
          </div>

          <p className="mx-auto mt-5 max-w-sm text-sm text-haze">Keep this ID. Your registration also appears in your member portal after you sign in with {form.email}.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button variant="ghost" onClick={() => downloadICS(event)}><CalendarPlus className="h-4 w-4" /> Add to calendar</Button>
            <Button variant="saffron" onClick={onClose}>Done</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
