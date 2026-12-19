import React from "react";
import {
  Award, Building2, Calendar, Code2, Cpu, Github, Globe, Heart, Presentation, Shield, Sparkles, Terminal, Users, type LucideIcon,
} from "lucide-react";
import SectionHead from "../ui/SectionHead";
import { HUE, type Hue } from "../ui/Node";
import { PROGRAMS_FALLBACK, sentence } from "../../lib/content";
import { spotMove } from "../../hooks";

const ICONS: Record<string, LucideIcon> = {
  code: Code2, code2: Code2, terminal: Terminal, building: Building2, presentation: Presentation, cpu: Cpu,
  award: Award, github: Github, users: Users, globe: Globe, shield: Shield, calendar: Calendar, heart: Heart,
};

function iconFor(p: { icon?: string; title?: string }): LucideIcon {
  const key = p.icon?.toLowerCase();
  if (key && ICONS[key]) return ICONS[key];
  const t = (p.title || "").toLowerCase();
  if (/hack|code/.test(t)) return Code2;
  if (/cyber|secur/.test(t)) return Shield;
  if (/ai|gener/.test(t)) return Cpu;
  if (/visit|campus|industry/.test(t)) return Building2;
  if (/talk|keynote|corporate/.test(t)) return Presentation;
  if (/pitch|startup/.test(t)) return Award;
  if (/open source/.test(t)) return Github;
  if (/system|api|workshop/.test(t)) return Terminal;
  return Sparkles;
}

// 12-column rhythm: wide, narrow / three equal / one full-width banner / pairs
const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-12", "lg:col-span-6", "lg:col-span-6"];
const HUES: Hue[] = ["blue", "saffron", "leaf"];

export default function Programs({ items }: { items?: any[] }) {
  const list = (items && items.length ? items : PROGRAMS_FALLBACK).slice(0, 8);

  return (
    <section id="programs" className="mx-auto max-w-7xl px-5 pt-32 sm:px-8 lg:pt-44">
      <SectionHead
        label="What we run" hue="saffron"
        title="Six ways to go from watching to doing."
        lead="Pick one that fits where you are today. Most members start with a workshop and end up leading one."
      />
      <div className="mt-14 grid gap-4 lg:grid-cols-12">
        {list.map((p, i) => {
          const hue = HUES[i % 3];
          const h = HUE[hue];
          const Icon = iconFor(p);
          const banner = SPANS[i % SPANS.length] === "lg:col-span-12";
          return (
            <article
              key={p.id || i} onPointerMove={spotMove}
              className={`spot ${h.spot} group relative flex min-h-[260px] overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-ink-850/90 to-ink-900/90 p-7 sm:p-8 ${SPANS[i % SPANS.length]} ${banner ? "flex-col justify-between gap-8 sm:flex-row sm:items-center" : "flex-col justify-between"}`}
            >
              <Icon aria-hidden className={`pointer-events-none absolute -right-6 -top-6 h-44 w-44 opacity-[0.05] transition duration-700 group-hover:rotate-6 group-hover:scale-110 group-hover:opacity-[0.1] ${h.text}`} strokeWidth={1} />
              <div className="relative flex items-start justify-between">
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${h.border} ${h.bg} ${h.text}`}><Icon className="h-6 w-6" /></span>
                {p.badge && <span className={`rounded-full border px-3 py-1 text-[13px] font-semibold ${h.border} ${h.text}`}>{sentence(p.badge)}</span>}
              </div>
              <div className={`relative ${banner ? "max-w-xl sm:text-right" : "mt-10"}`}>
                <h3 className="font-display text-[1.65rem] font-bold leading-tight tracking-[-0.02em] text-snow">{sentence(p.title)}</h3>
                <p className="mt-2.5 max-w-[46ch] text-base leading-relaxed text-mist sm:max-w-none">{p.description}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
