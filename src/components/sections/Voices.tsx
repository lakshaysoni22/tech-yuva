import React from "react";
import SectionHead from "../ui/SectionHead";
import { spotMove } from "../../hooks";

/** Rendered only when the CMS actually has testimonials or sponsors. */
export default function Voices({ testimonials, sponsors }: { testimonials?: any[]; sponsors?: any[] }) {
  const t = (testimonials ?? []).filter((x) => x?.quote).slice(0, 6);
  const s = (sponsors ?? []).filter((x) => x?.name);
  if (!t.length && !s.length) return null;

  return (
    <section id="voices" className="mx-auto max-w-7xl px-5 pt-32 sm:px-8 lg:pt-44">
      {t.length > 0 && (
        <>
          <SectionHead label="From the community" hue="saffron" title="What members say." />
          <div className="mt-12 columns-1 gap-4 space-y-4 md:columns-2 lg:columns-3">
            {t.map((x) => (
              <figure key={x.id || x.name} onPointerMove={spotMove} className="spot break-inside-avoid rounded-3xl border border-white/10 bg-ink-900/80 p-7">
                <blockquote className="text-lg leading-relaxed text-snow">“{x.quote}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  {x.avatar
                    ? <img src={x.avatar} alt="" loading="lazy" className="h-11 w-11 rounded-full object-cover" />
                    : <span className="flex h-11 w-11 items-center justify-center rounded-full bg-blue/20 font-display font-bold text-sky">{String(x.name).charAt(0)}</span>}
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-snow">{x.name}</p>
                    <p className="truncate text-sm text-haze">{[x.role, x.organization].filter(Boolean).join(", ")}</p>
                  </div>
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      )}

      {s.length > 0 && (
        <div className={t.length ? "mt-20" : ""}>
          <SectionHead label="Backed by" hue="leaf" title="Partners who show up." />
          <ul className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {s.map((x) => (
              <li key={x.name} className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-ink-900/80 p-6 text-center">
                {x.logo && <img src={x.logo} alt="" loading="lazy" className="h-10 w-auto max-w-[8rem] object-contain" />}
                <span className="font-semibold text-snow">{x.name}</span>
                {x.contribution && <span className="text-sm text-haze">{x.contribution}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
