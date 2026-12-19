import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, RotateCcw, Sparkles, X } from "lucide-react";
import TechYuvaLogo from "../TechYuvaLogo";
import { useEscape, useIsDesktop } from "../../hooks";

interface Msg { id: number; role: "user" | "ai"; text: string; error?: boolean }

const STORE = "ty_chat_v1";
const SUGGESTIONS = [
  "What is Tech Yuva?",
  "How do I join?",
  "Is it free for beginners?",
  "What events are coming up?",
];
const WELCOME: Msg = {
  id: 0, role: "ai",
  text: "Hi, I'm **YuvaAI**. Ask me about events, how to join, or what Tech Yuva does.",
};

/* ── Safe markdown-lite: **bold**, *italic*, `code`, [links](url), lists, rules. No innerHTML. ── */
function inline(text: string, key: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|\*[^*\s][^*]*\*|https?:\/\/[^\s)]+)/g);
  return parts.filter(Boolean).map((p, i) => {
    const k = `${key}-${i}`;
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={k}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("`") && p.endsWith("`")) return <code key={k}>{p.slice(1, -1)}</code>;
    const link = p.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (link) return <a key={k} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>;
    if (/^https?:\/\//.test(p)) return <a key={k} href={p} target="_blank" rel="noopener noreferrer">{p}</a>;
    if (p.startsWith("*") && p.endsWith("*") && p.length > 2) return <em key={k}>{p.slice(1, -1)}</em>;
    return <React.Fragment key={k}>{p}</React.Fragment>;
  });
}

function Markdown({ text }: { text: string }) {
  const blocks: React.ReactNode[] = [];
  let list: string[] = [];
  let para: string[] = [];
  const flushList = () => { if (list.length) { const items = list; blocks.push(<ul key={`u${blocks.length}`}>{items.map((l, i) => <li key={i}>{inline(l, `l${blocks.length}-${i}`)}</li>)}</ul>); list = []; } };
  const flushPara = () => { if (para.length) { blocks.push(<p key={`p${blocks.length}`}>{inline(para.join(" "), `p${blocks.length}`)}</p>); para = []; } };
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line) { flushList(); flushPara(); continue; }
    if (/^---+$/.test(line)) { flushList(); flushPara(); blocks.push(<hr key={`h${blocks.length}`} />); continue; }
    const li = line.match(/^[-*•]\s+(.*)$/);
    if (li) { flushPara(); list.push(li[1]); continue; }
    flushList(); para.push(line);
  }
  flushList(); flushPara();
  return <div className="chat-md">{blocks}</div>;
}

const load = (): Msg[] => {
  try { const s = JSON.parse(sessionStorage.getItem(STORE) || "null"); if (Array.isArray(s) && s.length) return s; } catch { /* ignore */ }
  return [WELCOME];
};

export default function YuvaAI({ open, setOpen }: { open: boolean; setOpen: (v: boolean) => void }) {
  const desktop = useIsDesktop();
  const [msgs, setMsgs] = useState<Msg[]>(load);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [typing, setTyping] = useState<{ id: number; shown: number } | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const seq = useRef(Math.max(0, ...load().map((m) => m.id)));
  const ctrl = useRef<AbortController | null>(null);

  useEscape(() => setOpen(false), open);
  useEffect(() => { try { sessionStorage.setItem(STORE, JSON.stringify(msgs.slice(-30))); } catch { /* ignore */ } }, [msgs]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [msgs, busy, typing?.shown]);
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 250); }, [open]);
  useEffect(() => () => ctrl.current?.abort(), []);

  // Reveal the reply progressively so long answers feel alive. Tap the bubble to skip.
  useEffect(() => {
    if (!typing) return;
    const msg = msgs.find((m) => m.id === typing.id);
    if (!msg) return setTyping(null);
    if (typing.shown >= msg.text.length) return setTyping(null);
    const step = Math.max(2, Math.ceil(msg.text.length / 140));
    const t = setTimeout(() => setTyping({ id: typing.id, shown: typing.shown + step }), 16);
    return () => clearTimeout(t);
  }, [typing, msgs]);

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || busy) return;
    const uid = ++seq.current;
    setMsgs((m) => [...m, { id: uid, role: "user", text }]);
    setInput(""); setBusy(true);
    ctrl.current?.abort();
    ctrl.current = new AbortController();
    try {
      const res = await fetch("/api/chat", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }), signal: ctrl.current.signal,
      });
      const data = await res.json().catch(() => ({}));
      const aid = ++seq.current;
      if (res.ok && data.text) {
        setMsgs((m) => [...m, { id: aid, role: "ai", text: String(data.text) }]);
        setTyping({ id: aid, shown: 0 });
      } else {
        setMsgs((m) => [...m, { id: aid, role: "ai", error: true, text: "I couldn't answer that just now. Please try again in a moment, or write to techyuva.org@gmail.com." }]);
      }
    } catch (e: any) {
      if (e?.name === "AbortError") return;
      setMsgs((m) => [...m, { id: ++seq.current, role: "ai", error: true, text: "I can't reach the server right now. Check your connection and try again." }]);
    } finally { setBusy(false); }
  };

  const reset = () => { ctrl.current?.abort(); setMsgs([WELCOME]); setTyping(null); setBusy(false); };
  const onlyWelcome = msgs.length === 1;

  const panelClass = useMemo(
    () => (desktop
      ? "bottom-24 right-6 h-[min(640px,calc(100dvh-8rem))] w-[400px] rounded-3xl"
      : "inset-x-0 bottom-0 h-[88dvh] rounded-t-3xl"),
    [desktop],
  );

  return createPortal(
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="fab" onClick={() => setOpen(true)} aria-label="Ask YuvaAI"
            initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }}
            whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}
            transition={{ type: "spring", stiffness: 400, damping: 24, delay: 1.2 }}
            className="group fixed bottom-5 right-5 z-[80] flex h-14 items-center gap-2.5 rounded-full border border-sky/30 bg-ink-800/90 pl-2 pr-2 text-sm font-semibold sm:pr-5 text-snow shadow-[0_14px_40px_-10px_rgba(47,140,255,0.6)] backdrop-blur-xl sm:bottom-6 sm:right-6"
          >
            <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-b from-sky to-blue text-ink-950">
              <span className="ping-soft absolute inset-0 rounded-full bg-sky/50" aria-hidden />
              <Sparkles className="relative h-[18px] w-[18px]" />
            </span>
            <span className="hidden sm:inline">Ask YuvaAI</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section
            key="panel" role="dialog" aria-label="YuvaAI assistant"
            initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className={`panel !bg-ink-900 fixed z-[110] flex flex-col overflow-hidden shadow-[0_40px_100px_-20px_rgba(0,0,0,0.9)] ${panelClass}`}
          >
            <header className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5">
              <TechYuvaLogo size={36} />
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-bold leading-tight text-snow">YuvaAI</p>
                <p className="flex items-center gap-1.5 text-xs text-mist"><span className="h-1.5 w-1.5 rounded-full bg-leaf" /> Answers about Tech Yuva</p>
              </div>
              {!onlyWelcome && (
                <button onClick={reset} aria-label="Start over" title="Start over" className="rounded-full p-2 text-mist transition hover:bg-white/10 hover:text-snow"><RotateCcw className="h-4 w-4" /></button>
              )}
              <button onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-full p-2 text-mist transition hover:bg-white/10 hover:text-snow"><X className="h-5 w-5" /></button>
            </header>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
              {msgs.map((m) => {
                const shown = typing?.id === m.id ? m.text.slice(0, typing.shown) : m.text;
                return (
                  <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div
                      onClick={() => typing?.id === m.id && setTyping(null)}
                      className={`max-w-[88%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
                        m.role === "user" ? "rounded-br-md bg-gradient-to-b from-blue to-[#1f6fe0] text-white"
                          : m.error ? "rounded-bl-md border border-red-400/25 bg-red-400/10 text-red-200"
                          : "rounded-bl-md border border-white/10 bg-white/[0.05] text-mist"}`}
                    >
                      {m.role === "ai" ? <Markdown text={shown} /> : m.text}
                    </div>
                  </div>
                );
              })}
              {busy && (
                <div className="flex justify-start">
                  <div className="dots rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.05] px-4 py-3.5" aria-label="YuvaAI is typing"><span /><span /><span /></div>
                </div>
              )}
              {onlyWelcome && !busy && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} onClick={() => send(s)} className="rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-sm text-mist transition hover:border-sky/60 hover:bg-white/[0.08] hover:text-snow">{s}</button>
                  ))}
                </div>
              )}
              <div ref={end} />
            </div>

            <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="border-t border-white/10 p-3">
              <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-ink-950/70 p-1.5 pl-4 transition focus-within:border-sky/60 focus-within:ring-4 focus-within:ring-sky/10">
                <textarea
                  ref={inputRef} rows={1} value={input} maxLength={500} placeholder="Ask anything…" aria-label="Your question"
                  onChange={(e) => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`; }}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                  className="max-h-[120px] min-h-[40px] flex-1 resize-none bg-transparent py-2 text-[15px] text-snow outline-none placeholder:text-haze"
                />
                <button type="submit" disabled={!input.trim() || busy} aria-label="Send"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-b from-sky to-blue text-ink-950 transition disabled:opacity-40">
                  <ArrowUp className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-2 px-1 text-center text-[11px] text-haze">AI can make mistakes. Check event details on the event page.</p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>,
    document.body,
  );
}
