import React from "react";
import { Github, Instagram, Linkedin, Mail, MessageCircle } from "lucide-react";
import TechYuvaLogo from "../TechYuvaLogo";
import { Link } from "../../lib/router";
import { NAV_LINKS, SITE } from "../../lib/content";

const social = [
  { label: "WhatsApp", href: SITE.whatsapp, Icon: MessageCircle },
  { label: "Instagram", href: SITE.instagram, Icon: Instagram },
  { label: "LinkedIn", href: SITE.linkedin, Icon: Linkedin },
  { label: "GitHub", href: SITE.github, Icon: Github },
  { label: "Email", href: `mailto:${SITE.email}`, Icon: Mail },
];

export default function Footer({ footerText, onPrivacy }: { footerText?: string; onPrivacy: () => void }) {
  const col = "text-[15px] text-mist transition hover:text-snow";
  const head = "font-display text-base font-semibold text-snow";
  return (
    <footer className="relative mt-32 overflow-hidden border-t border-white/10 bg-footer-bg">
      <div className="tricolor absolute inset-x-0 top-0 h-px opacity-70" aria-hidden />

      {/* Oversized Devanagari wordmark — "yuva", the community's name */}
      <div aria-hidden className="deva pointer-events-none absolute -bottom-[6vw] left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[34vw] leading-none outline-text opacity-60 md:text-[24vw]"
           style={{ maskImage: "linear-gradient(to top, #000 10%, transparent 90%)", WebkitMaskImage: "linear-gradient(to top, #000 10%, transparent 90%)" }}>
        युवा
      </div>

      <div className="relative mx-auto max-w-7xl px-5 pb-40 pt-20 sm:px-8 md:pb-52">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-4">
              <TechYuvaLogo size={84} glow />
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-snow">Tech Yuva</p>
                <p className="text-sm text-mist">{SITE.tagline}</p>
              </div>
            </div>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-mist">
              A student-led tech community in {SITE.location}. We run hackathons, workshops and industry visits for people who want to build.
            </p>
            <ul className="mt-6 flex gap-2">
              {social.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" aria-label={label} title={label}
                     className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-mist transition hover:-translate-y-0.5 hover:border-sky/60 hover:bg-white/[0.08] hover:text-snow">
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Explore" className="md:col-span-2 md:col-start-7">
            <h3 className={head}>Explore</h3>
            <ul className="mt-4 space-y-3">
              {NAV_LINKS.map((l) => <li key={l.id}><a className={col} href={`/#${l.id}`}>{l.label}</a></li>)}
              <li><Link className={col} to="/events">All events</Link></li>
            </ul>
          </nav>

          <nav aria-label="Community" className="md:col-span-2">
            <h3 className={head}>Community</h3>
            <ul className="mt-4 space-y-3">
              <li><a className={col} href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp group</a></li>
              <li><a className={col} href={SITE.joinForm} target="_blank" rel="noopener noreferrer">Application form</a></li>
              <li><Link className={col} to="/portal">Member portal</Link></li>
              <li><a className={col} href="/#verify">Verify a certificate</a></li>
            </ul>
          </nav>

          <nav aria-label="Partner" className="md:col-span-2">
            <h3 className={head}>Partner with us</h3>
            <ul className="mt-4 space-y-3">
              <li><a className={col} href={SITE.partnerForm} target="_blank" rel="noopener noreferrer">Community partner</a></li>
              <li><a className={col} href={SITE.sponsorForm} target="_blank" rel="noopener noreferrer">Sponsor an event</a></li>
              <li><a className={col} href={`mailto:${SITE.email}`}>{SITE.email}</a></li>
            </ul>
          </nav>
        </div>

        <div className="mt-16 flex flex-col gap-3 border-t border-white/10 pt-6 text-sm text-haze sm:flex-row sm:items-center sm:justify-between">
          <p>{footerText || `© ${new Date().getFullYear()} Tech Yuva. Built by students, for students.`}</p>
          <button onClick={onPrivacy} className="w-fit text-mist underline-offset-4 transition hover:text-snow hover:underline">Privacy policy</button>
        </div>
      </div>
    </footer>
  );
}
