import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Award, BadgeCheck, Clock, Copy, Github, LogOut, Mail, ShieldCheck, Ticket } from "lucide-react";
import Button from "../components/ui/Button";
import CertificateViewer from "../components/CertificateViewer";
import { Link } from "../lib/router";
import { useAuth } from "../lib/auth";
import { useEvents } from "../lib/queries";
import { eventSlug } from "../lib/content";
import { copyText, useDocumentMeta } from "../hooks";
import { useToast } from "../components/ui/Toast";

const ROLE_LABEL: Record<string, string> = { admin: "Admin", member: "Member", visitor: "Visitor" };

export default function Portal() {
  const { user, openLogin, logout, isAdmin } = useAuth();
  const { events } = useEvents();
  const toast = useToast();
  const [cert, setCert] = useState<any>(null);
  useDocumentMeta("Member portal | Tech Yuva");

  // Signed-out visitors get the sign-in dialog, not a dead page.
  useEffect(() => { if (!user) openLogin("/portal"); }, [user]);

  const regs = useQuery<any[]>({
    queryKey: ["myRegistrations", user?.email],
    enabled: !!user,
    queryFn: async () => {
      const r = await fetch(`/api/registrations?email=${encodeURIComponent(user!.email)}`);
      return r.ok ? await r.json() : [];
    },
  });
  const certs = useQuery<any[]>({
    queryKey: ["myCertificates", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const r = await fetch(`/api/certificates?userId=${encodeURIComponent(user!.id)}`);
      return r.ok ? await r.json() : [];
    },
  });

  if (!user) {
    return (
      <main className="mx-auto flex min-h-[70dvh] max-w-xl flex-col items-center justify-center px-5 pt-28 text-center">
        <h1 className="font-display text-3xl font-bold text-snow">Sign in to see your portal</h1>
        <p className="mt-3 text-mist">Your event registrations and certificates live here.</p>
        <Button variant="saffron" size="lg" className="mt-7" onClick={() => openLogin("/portal")}>Sign in</Button>
        <Button to="/" variant="quiet" className="mt-2">Back to home</Button>
      </main>
    );
  }

  const myRegs = regs.data ?? [], myCerts = certs.data ?? [];
  const loading = regs.isLoading || certs.isLoading;

  return (
    <main className="mx-auto max-w-6xl px-5 pb-10 pt-32 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-6 rounded-3xl border border-white/10 bg-ink-900/70 p-6 sm:p-8">
        <div className="flex items-center gap-5">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue to-sky font-display text-2xl font-bold text-ink-950">{(user.name || "U").charAt(0).toUpperCase()}</span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-display text-2xl font-bold text-snow sm:text-3xl">{user.name || "Member"}</h1>
              <span className="rounded-full border border-sky/40 bg-blue/15 px-3 py-0.5 text-[13px] font-semibold text-sky">{ROLE_LABEL[user.role] ?? user.role}</span>
            </div>
            <p className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-mist">
              <span className="flex items-center gap-1.5"><Mail className="h-4 w-4 text-haze" /> {user.email}</span>
              {user.github && <span className="flex items-center gap-1.5"><Github className="h-4 w-4 text-haze" /> {user.github}</span>}
            </p>
          </div>
        </div>
        <div className="flex gap-3">
          {isAdmin && <Button to="/admin" variant="blue"><ShieldCheck className="h-4 w-4" /> Admin console</Button>}
          <Button variant="ghost" onClick={logout}><LogOut className="h-4 w-4" /> Sign out</Button>
        </div>
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-12">
        <section aria-labelledby="reg-h" className="lg:col-span-7">
          <h2 id="reg-h" className="flex items-center gap-2.5 font-display text-2xl font-bold text-snow"><Ticket className="h-5 w-5 text-sky" /> My registrations <span className="numeral text-base text-haze">{myRegs.length}</span></h2>
          <div className="mt-5 space-y-3">
            {loading && <div className="h-24 animate-pulse rounded-2xl bg-ink-850" />}
            {!loading && myRegs.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 p-8">
                <p className="font-semibold text-snow">You have not registered for an event yet.</p>
                <p className="mt-1.5 text-mist">Pick one from the events page and it will show up here, with your attendance and certificate.</p>
                <Button to="/events" variant="saffron" className="mt-5">Browse events</Button>
              </div>
            )}
            {myRegs.map((r) => {
              const ev = events.find((e) => e.id === r.eventId);
              return (
                <article key={r.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-ink-900/70 p-5">
                  <div className="min-w-0">
                    {ev
                      ? <Link to={`/events/${eventSlug(ev)}`} className="font-display text-lg font-semibold text-snow underline-offset-4 hover:underline">{ev.title}</Link>
                      : <p className="font-display text-lg font-semibold text-snow">Tech Yuva event</p>}
                    <p className="mt-1 text-[15px] text-haze">Registered {new Date(r.registeredAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}{r.teamSize > 1 ? ` · team of ${r.teamSize}` : ""}</p>
                  </div>
                  {r.attended
                    ? <span className="flex items-center gap-1.5 rounded-full bg-leaf/15 px-3.5 py-1.5 text-sm font-semibold text-leaf-soft"><BadgeCheck className="h-4 w-4" /> Attended</span>
                    : <span className="flex items-center gap-1.5 rounded-full bg-white/[0.06] px-3.5 py-1.5 text-sm font-semibold text-mist"><Clock className="h-4 w-4" /> Registered</span>}
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="cert-h" className="lg:col-span-5">
          <h2 id="cert-h" className="flex items-center gap-2.5 font-display text-2xl font-bold text-snow"><Award className="h-5 w-5 text-saffron" /> Certificates <span className="numeral text-base text-haze">{myCerts.length}</span></h2>
          <div className="mt-5 space-y-3">
            {!loading && myCerts.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/15 p-8">
                <p className="font-semibold text-snow">No certificates yet.</p>
                <p className="mt-1.5 text-mist">After an event ends and your attendance is recorded, your certificate appears here automatically.</p>
              </div>
            )}
            {myCerts.map((c) => (
              <article key={c.id} className="rounded-2xl border border-saffron/25 bg-ink-900/70 p-5">
                <p className="font-display text-lg font-semibold text-snow">{c.eventTitle}</p>
                <p className="mt-1 text-sm text-haze">Issued {new Date(c.issueDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Button size="sm" variant="saffron" onClick={() => setCert(c)}>View certificate</Button>
                  <button
                    onClick={async () => toast((await copyText(c.verificationCode)) ? "Code copied" : "Could not copy", "ok")}
                    className="numeral flex h-9 items-center gap-2 rounded-full border border-white/15 px-3.5 text-[13px] text-mist transition hover:border-white/40 hover:text-snow"
                    aria-label={`Copy verification code ${c.verificationCode}`}
                  >
                    {c.verificationCode} <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
      <CertificateViewer certificate={cert} isOpen={!!cert} onClose={() => setCert(null)} />
    </main>
  );
}
