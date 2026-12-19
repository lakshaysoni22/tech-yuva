import React, { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BadgeCheck, Plus, SearchX, ShieldCheck } from "lucide-react";
import SectionHead from "../ui/SectionHead";
import Button from "../ui/Button";
import { FAQ } from "../../lib/content";

function Item({ q, a, open, onToggle, id }: { q: string; a: string; open: boolean; onToggle: () => void; id: string }) {
  return (
    <div className="border-b border-white/10">
      <h3>
        <button
          onClick={onToggle} aria-expanded={open} aria-controls={`${id}-panel`} id={`${id}-btn`}
          className="group flex w-full items-center justify-between gap-6 py-6 text-left"
        >
          <span className={`font-display text-xl font-semibold transition-colors sm:text-2xl ${open ? "text-snow" : "text-mist group-hover:text-snow"}`}>{q}</span>
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${open ? "rotate-45 border-saffron/60 bg-saffron/15 text-saffron" : "border-white/15 text-mist group-hover:border-white/40"}`}>
            <Plus className="h-4 w-4" />
          </span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`} role="region" aria-labelledby={`${id}-btn`}
            initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden"
          >
            <p className="max-w-[62ch] pb-7 text-lg leading-relaxed text-mist">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type Result =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ok"; name: string; event: string; date: string; code: string }
  | { kind: "none" }
  | { kind: "error" };

function CertificateCheck() {
  const [code, setCode] = useState("");
  const [res, setRes] = useState<Result>({ kind: "idle" });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = code.trim();
    if (!c) return;
    setRes({ kind: "loading" });
    try {
      const r = await fetch(`/api/certificates/verify/${encodeURIComponent(c)}`);
      if (r.status === 404) return setRes({ kind: "none" });
      if (!r.ok) return setRes({ kind: "error" });
      const j = await r.json();
      if (!j.verified || !j.certificate) return setRes({ kind: "none" });
      const cert = j.certificate;
      setRes({
        kind: "ok", name: cert.recipientName, event: cert.eventTitle, code: cert.verificationCode,
        date: new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(new Date(cert.issueDate)),
      });
    } catch { setRes({ kind: "error" }); }
  };

  return (
    <div id="verify" className="panel relative overflow-hidden rounded-3xl p-7 sm:p-9">
      <ShieldCheck aria-hidden className="absolute -right-8 -top-8 h-48 w-48 text-leaf/[0.07]" strokeWidth={1} />
      <h3 className="relative font-display text-2xl font-bold text-snow">Verify a certificate</h3>
      <p className="relative mt-2 text-mist">Enter the code printed on a Tech Yuva certificate to confirm who it was issued to.</p>

      <form onSubmit={submit} className="relative mt-6 flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="cert-code">Verification code</label>
        <input
          id="cert-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Certificate code"
          autoComplete="off" spellCheck={false} maxLength={64}
          className="font-mono h-12 min-h-12 w-full min-w-0 shrink-0 rounded-full sm:w-auto sm:flex-1 border border-white/15 bg-ink-950/60 px-5 text-[14px] text-snow placeholder:text-haze/70 focus:border-leaf/70 focus:outline-none"
        />
        <Button variant="blue" type="submit" disabled={!code.trim() || res.kind === "loading"}>
          {res.kind === "loading" ? "Checking" : "Verify"}
        </Button>
      </form>

      <div aria-live="polite" className={`relative ${res.kind === "idle" || res.kind === "loading" ? "" : "mt-5"}`}>
        {res.kind === "ok" && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-4 rounded-2xl border border-leaf/40 bg-leaf/10 p-5">
            <BadgeCheck className="mt-0.5 h-6 w-6 shrink-0 text-leaf" />
            <div className="min-w-0">
              <p className="font-semibold text-snow">Valid certificate</p>
              <p className="mt-1 text-mist"><span className="text-snow">{res.name}</span> completed <span className="text-snow">{res.event}</span>.</p>
              <p className="mt-1 text-sm text-haze">Issued {res.date}. <span className="numeral">{res.code}</span></p>
            </div>
          </motion.div>
        )}
        {res.kind === "none" && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-4 rounded-2xl border border-saffron/40 bg-saffron/10 p-5">
            <SearchX className="mt-0.5 h-6 w-6 shrink-0 text-saffron" />
            <p className="text-mist">No certificate matches that code. Check for typos, or ask the holder to copy it from their member portal.</p>
          </motion.div>
        )}
        {res.kind === "error" && (
          <p className="rounded-2xl border border-white/10 p-5 text-mist">The check could not run right now. Try again in a minute.</p>
        )}
      </div>
    </div>
  );
}

export default function FaqVerify() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="mx-auto max-w-7xl px-5 pt-32 sm:px-8 lg:pt-44">
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          <SectionHead label="Questions" hue="blue" title="Things people ask before joining." />
          <div className="mt-10"><CertificateCheck /></div>
        </div>
        <div className="border-t border-white/10 lg:col-span-7 lg:mt-4">
          {FAQ.map((f, i) => (
            <Item key={f.q} id={`faq-${i}`} q={f.q} a={f.a} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
          ))}
        </div>
      </div>
    </section>
  );
}
