import React, { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Check, Copy, Loader2, Play } from "lucide-react";
import SectionHead from "../ui/SectionHead";
import { Node, HUE, type Hue } from "../ui/Node";
import { PILLARS, SITE } from "../../lib/content";
import { copyText } from "../../hooks";

const STATEMENT =
  "Most students learn alone, from tutorials, and never ship. Tech Yuva puts you in a room with people who build: workshops that start with code, hackathons with real deadlines, and visits to the teams doing it for a living.";

function Word({ children, p, range, reduce }: { children: string; p: MotionValue<number>; range: [number, number]; reduce: boolean }) {
  const o = useTransform(p, range, [0.16, 1]);
  return <motion.span style={{ opacity: reduce ? 1 : o }} className="inline-block pr-[0.28em]">{children}</motion.span>;
}

/** Words light up as the statement passes through the reading line. */
function ScrubStatement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.82", "end 0.5"] });
  const words = STATEMENT.split(" ");
  return (
    <p ref={ref} className="font-display text-[clamp(1.65rem,3.6vw,3rem)] font-semibold leading-[1.18] tracking-[-0.025em] text-snow"
       style={{ fontVariationSettings: '"wdth" 92' }}>
      <span className="sr-only">{STATEMENT}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <Word key={i} p={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} reduce={reduce}>{w}</Word>
        ))}
      </span>
    </p>
  );
}

/* ── tiny, safe code "runner": highlights, never evaluates CMS-provided code ── */
const DEFAULT_CODE = `const member = {
  name: "you",
  learn: true,
  build: true,
  community: "Tech Yuva",
};

console.log(\`\${member.name} just joined.\`);`;

const TOKEN = /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|if|else|true|false|null|new|import|from|export|async|await)\b|(\b\d+(?:\.\d+)?\b)/gm;

function highlight(line: string) {
  const out: React.ReactNode[] = [];
  let last = 0, m: RegExpExecArray | null;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(line))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const cls = m[1] ? "text-haze italic" : m[2] ? "text-leaf-soft" : m[3] ? "text-saffron-soft" : "text-sky";
    out.push(<span key={m.index} className={cls}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  out.push(line.slice(last));
  return out;
}

function fakeOutput(code: string): string[] {
  const outs: string[] = [];
  const re = /console\.log\(\s*(["'`])([\s\S]*?)\1\s*\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) outs.push(m[2].replace(/\$\{[^}]*\}/g, "you"));
  return outs.length ? outs : ["Done."];
}

function Console({ code }: { code: string }) {
  const [state, setState] = useState<"idle" | "run" | "done">("idle");
  const [lines, setLines] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const lineList = code.split("\n");

  const run = () => {
    if (state === "run") return;
    setState("run"); setLines([]);
    const steps = ["Compiling…", "Connecting to the community…", ...fakeOutput(code).map((o) => `> ${o}`)];
    steps.forEach((s, i) => setTimeout(() => {
      setLines((l) => [...l, s]);
      if (i === steps.length - 1) setState("done");
    }, 420 * (i + 1)));
  };
  const copy = async () => { if (await copyText(code)) { setCopied(true); setTimeout(() => setCopied(false), 1600); } };

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900/80">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5">
        <span className="font-mono text-xs text-mist">yuva.ts</span>
        <div className="flex items-center gap-1">
          <button onClick={copy} aria-label="Copy code" className="rounded-lg p-2 text-haze transition hover:bg-white/10 hover:text-snow">
            {copied ? <Check className="h-4 w-4 text-leaf" /> : <Copy className="h-4 w-4" />}
          </button>
          <button onClick={run} disabled={state === "run"} className="flex items-center gap-1.5 rounded-full bg-leaf/15 px-3.5 py-1.5 text-sm font-semibold text-leaf-soft transition hover:bg-leaf/25 disabled:opacity-70">
            {state === "run" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5 fill-current" />}
            Run
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto px-4 py-4 font-mono text-[12.5px] leading-[1.85] text-mist" aria-label="Code sample">
        {lineList.map((l, i) => (
          <div key={i} className="flex gap-4"><span className="w-4 shrink-0 select-none text-right text-ink-600">{i + 1}</span><code className="whitespace-pre">{highlight(l) || " "}</code></div>
        ))}
      </pre>
      <div className="min-h-[92px] border-t border-white/10 bg-ink-950/60 px-4 py-3 font-mono text-[12.5px] leading-relaxed" aria-live="polite">
        {lines.length === 0 ? <span className="text-haze">Press Run to see what happens.</span> :
          lines.map((l, i) => <div key={i} className={l.startsWith(">") ? "text-leaf-soft" : "text-haze"}>{l}</div>)}
      </div>
    </div>
  );
}

export default function Mission({ about, hero }: { about?: any[]; hero?: any }) {
  const pillars = about && about.length
    ? about.slice(0, 4).map((c, i) => ({ title: c.heading || c.title, body: c.description, hue: (["blue", "saffron", "leaf"] as Hue[])[i % 3], foot: c.footerText }))
    : PILLARS.map((p) => ({ ...p, foot: "" }));

  return (
    <section id="mission" className="relative mx-auto max-w-7xl px-5 pt-32 sm:px-8 lg:pt-44">
      <SectionHead label="Our mission" hue="blue" title="A community for people who build." />
      <div className="mt-10 max-w-5xl"><ScrubStatement /></div>

      <div className="mt-20 grid gap-12 lg:grid-cols-12 lg:gap-16">
        <ul className="divide-y divide-white/10 border-y border-white/10 lg:col-span-7">
          {pillars.map((p) => (
            <li key={p.title} className="group grid gap-3 py-8 sm:grid-cols-[auto_1fr] sm:gap-8">
              <div className="flex items-start gap-3 sm:w-52">
                <span className="mt-1.5"><Node hue={p.hue} size={20} /></span>
                <h3 className={`font-display text-xl font-semibold leading-snug text-snow transition-colors ${HUE[p.hue].hover}`}>{p.title}</h3>
              </div>
              <div>
                <p className="max-w-[52ch] text-[17px] leading-relaxed text-mist">{p.body}</p>
                {p.foot && <p className={`mt-3 text-sm font-medium ${HUE[p.hue].text}`}>{p.foot}</p>}
              </div>
            </li>
          ))}
        </ul>

        <div className="lg:col-span-5">
          <Console code={(hero?.terminalCode as string)?.trim() || DEFAULT_CODE} />
          <p className="mt-4 text-sm text-haze">Your first line of code at Tech Yuva doesn't need to be perfect. It needs to run.</p>
        </div>
      </div>
    </section>
  );
}
