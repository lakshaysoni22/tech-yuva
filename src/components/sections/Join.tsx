import React from "react";
import { Handshake, MessageCircle, Sparkles } from "lucide-react";
import Button from "../ui/Button";
import { SITE } from "../../lib/content";
import { spotMove } from "../../hooks";

/**
 * The closing section. One big action, two quieter doors for organisations.
 * No sign-up form here on purpose: the application form and WhatsApp
 * community already do that job without storing extra personal data.
 */
export default function Join() {
  return (
    <section id="join" className="mx-auto max-w-7xl px-5 pb-28 pt-32 sm:px-8 lg:pt-44">
      <div onPointerMove={spotMove} className="spot relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-ink-800 via-ink-850 to-ink-900 px-6 py-14 sm:px-12 sm:py-20 lg:px-20">
        {/* three traces leaving the card, in the logo's colours */}
        <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMaxYMid slice" className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[38%] opacity-80 lg:block">
          <g fill="none" strokeWidth="2" strokeLinecap="round">
            <path d="M0 80 H150 L190 40 H400" stroke="#ff8a1f" strokeOpacity="0.35" />
            <path d="M0 150 H400" stroke="#ffffff" strokeOpacity="0.25" />
            <path d="M0 220 H150 L190 260 H400" stroke="#27c75f" strokeOpacity="0.35" />
            <path d="M0 80 H150 L190 40 H400" stroke="#ff8a1f" className="trace-pulse" />
            <path d="M0 150 H400" stroke="#ffffff" className="trace-pulse" style={{ animationDelay: "0.8s" }} />
            <path d="M0 220 H150 L190 260 H400" stroke="#27c75f" className="trace-pulse" style={{ animationDelay: "1.6s" }} />
          </g>
          <circle cx="190" cy="40" r="6" fill="#ff8a1f" /><circle cx="260" cy="150" r="6" fill="#eef4ff" /><circle cx="190" cy="260" r="6" fill="#27c75f" />
        </svg>

        <div className="relative max-w-2xl">
          <h2 className="font-display text-[clamp(2.4rem,6vw,4.6rem)] font-bold leading-[1] tracking-[-0.035em] text-snow" style={{ fontVariationSettings: '"wdth" 88' }}>
            Your first event is one message away.
          </h2>
          <p className="mt-6 max-w-[50ch] text-lg leading-relaxed text-mist">
            Join the WhatsApp community to hear about workshops and hackathons first, then fill in the short application so we know what you want to build.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Button href={SITE.whatsapp} variant="saffron" size="lg" magnetic><MessageCircle className="h-5 w-5" /> Join on WhatsApp</Button>
            <Button href={SITE.joinForm} variant="ghost" size="lg">Fill in the application</Button>
          </div>
        </div>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Door
          icon={<Handshake className="h-6 w-6" />} hue="blue" title="Partner with us"
          body="Colleges and communities: co-host a workshop or hackathon with our team."
          action={<Button href={SITE.partnerForm} variant="ghost">Community partner form</Button>}
        />
        <Door
          icon={<Sparkles className="h-6 w-6" />} hue="saffron" title="Sponsor an event"
          body="Companies: put your tools in front of students who build with them the same day."
          action={<Button href={SITE.sponsorForm} variant="ghost">Sponsor form</Button>}
          extra={<a href={`mailto:${SITE.email}`} className="text-[15px] font-medium text-mist underline-offset-4 transition hover:text-snow hover:underline">{SITE.email}</a>}
        />
      </div>
    </section>
  );
}

function Door({ icon, title, body, action, extra, hue }: { icon: React.ReactNode; title: string; body: string; action: React.ReactNode; extra?: React.ReactNode; hue: "blue" | "saffron" }) {
  return (
    <article onPointerMove={spotMove} className={`spot ${hue === "saffron" ? "spot-saffron" : ""} flex flex-col justify-between gap-8 rounded-3xl border border-white/10 bg-ink-900/80 p-7 sm:p-9`}>
      <div>
        <span className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${hue === "saffron" ? "border-saffron/40 bg-saffron/15 text-saffron" : "border-blue/40 bg-blue/15 text-sky"}`}>{icon}</span>
        <h3 className="mt-6 font-display text-2xl font-bold text-snow">{title}</h3>
        <p className="mt-2 max-w-[44ch] text-mist">{body}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">{action}{extra}</div>
    </article>
  );
}
