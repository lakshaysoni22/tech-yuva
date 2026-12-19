import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight, Calendar, CornerDownLeft, FileCheck2, Github, Home, Images, Instagram, LayoutDashboard,
  Linkedin, LogIn, LogOut, Mail, MessageCircle, Rocket, Search, ShieldCheck, Sparkles, Users,
} from "lucide-react";
import { useRouter } from "../../lib/router";
import { useAuth } from "../../lib/auth";
import { useEvents } from "../../lib/queries";
import { NAV_LINKS, SITE, eventSlug, formatEventDate } from "../../lib/content";
import { copyText, useEscape, useFocusTrap, useLockBody } from "../../hooks";
import { useToast } from "../ui/Toast";

interface Cmd {
  id: string; group: string; label: string; hint?: string; keywords?: string;
  icon: React.ReactNode; run: () => void;
}

interface Props { open: boolean; onClose: () => void; onAskAI: () => void }

export default function CommandPalette({ open, onClose, onAskAI }: Props) {
  const { navigate, loc } = useRouter();
  const { user, isAdmin, openLogin, logout } = useAuth();
  const { upcoming, past } = useEvents();
  const toast = useToast();
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  useLockBody(open); useEscape(onClose, open); useFocusTrap(panel, open);

  useEffect(() => { if (open) { setQ(""); setIdx(0); } }, [open]);

  const go = (path: string) => () => { onClose(); navigate(path); };
  const ext = (url: string) => () => { onClose(); window.open(url, "_blank", "noopener,noreferrer"); };
  const icon = "h-[18px] w-[18px]";

  const commands = useMemo<Cmd[]>(() => {
    const sectionIcons: Record<string, React.ReactNode> = {
      mission: <Sparkles className={icon} />, programs: <Rocket className={icon} />, journey: <Users className={icon} />,
      events: <Calendar className={icon} />, gallery: <Images className={icon} />, faq: <Search className={icon} />,
    };
    const list: Cmd[] = [
      { id: "home", group: "Go to", label: "Home", icon: <Home className={icon} />, run: go("/") },
      ...NAV_LINKS.map((l) => ({ id: `s-${l.id}`, group: "Go to", label: l.label, hint: "Section", icon: sectionIcons[l.id], run: go(`/#${l.id}`) })),
      { id: "all-events", group: "Go to", label: "All events", hint: "Page", icon: <Calendar className={icon} />, run: go("/events") },
      ...upcoming.slice(0, 4).map((e) => ({ id: `e-${e.id}`, group: "Events", label: e.title, hint: `Upcoming · ${formatEventDate(e, { year: undefined })}`, keywords: e.tags.join(" "), icon: <Calendar className={`${icon} text-saffron`} />, run: go(`/events/${eventSlug(e)}`) })),
      ...past.slice(0, 5).map((e) => ({ id: `e-${e.id}`, group: "Events", label: e.title, hint: `Past · ${formatEventDate(e)}`, keywords: e.tags.join(" "), icon: <Calendar className={icon} />, run: go(`/events/${eventSlug(e)}`) })),
      { id: "ai", group: "Actions", label: "Ask YuvaAI", hint: "Chat assistant", keywords: "chat help question bot", icon: <Sparkles className={`${icon} text-sky`} />, run: () => { onClose(); onAskAI(); } },
      { id: "join", group: "Actions", label: "Join the WhatsApp community", keywords: "whatsapp group", icon: <MessageCircle className={`${icon} text-leaf`} />, run: ext(SITE.whatsapp) },
      { id: "apply", group: "Actions", label: "Open the application form", keywords: "apply join form", icon: <ArrowUpRight className={icon} />, run: ext(SITE.joinForm) },
      { id: "verify", group: "Actions", label: "Verify a certificate", keywords: "certificate check code", icon: <FileCheck2 className={icon} />, run: go("/#verify") },
      { id: "copy-email", group: "Actions", label: "Copy contact email", hint: SITE.email, keywords: "mail contact", icon: <Mail className={icon} />, run: async () => { onClose(); (await copyText(SITE.email)) ? toast("Email copied", "ok") : toast(SITE.email); } },
      { id: "partner", group: "Actions", label: "Become a community partner", icon: <Users className={icon} />, run: ext(SITE.partnerForm) },
      { id: "sponsor", group: "Actions", label: "Sponsor an event", icon: <Rocket className={icon} />, run: ext(SITE.sponsorForm) },
      ...(user
        ? [
            { id: "portal", group: "Account", label: isAdmin ? "Admin console" : "Member portal", icon: isAdmin ? <ShieldCheck className={icon} /> : <LayoutDashboard className={icon} />, run: go(isAdmin ? "/admin" : "/portal") },
            { id: "logout", group: "Account", label: "Sign out", icon: <LogOut className={icon} />, run: () => { onClose(); logout(); } },
          ]
        : [{ id: "login", group: "Account", label: "Sign in", keywords: "login member portal", icon: <LogIn className={icon} />, run: () => { onClose(); openLogin(); } }]),
      { id: "ig", group: "Follow", label: "Instagram", icon: <Instagram className={icon} />, run: ext(SITE.instagram) },
      { id: "li", group: "Follow", label: "LinkedIn", icon: <Linkedin className={icon} />, run: ext(SITE.linkedin) },
      { id: "gh", group: "Follow", label: "GitHub", icon: <Github className={icon} />, run: ext(SITE.github) },
    ];
    return list;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upcoming, past, user, isAdmin, loc.path]);

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return commands;
    return commands
      .map((c) => {
        const hay = `${c.label} ${c.group} ${c.hint ?? ""} ${c.keywords ?? ""}`.toLowerCase();
        if (!terms.every((t) => hay.includes(t))) return null;
        const starts = c.label.toLowerCase().startsWith(terms[0]) ? 2 : 0;
        return { c, score: starts + (c.label.toLowerCase().includes(terms[0]) ? 1 : 0) };
      })
      .filter(Boolean)
      .sort((a, b) => b!.score - a!.score)
      .map((x) => x!.c);
  }, [q, commands]);

  useEffect(() => setIdx(0), [q]);
  useEffect(() => {
    list.current?.querySelector<HTMLElement>(`[data-i="${idx}"]`)?.scrollIntoView({ block: "nearest" });
  }, [idx]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIdx((i) => Math.min(results.length - 1, i + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); results[idx]?.run(); }
  };

  let lastGroup = "";
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[150] flex items-start justify-center px-3 pt-[12vh]"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
          <div className="absolute inset-0 bg-ink-950/75 backdrop-blur-md" onClick={onClose} aria-hidden />
          <motion.div
            ref={panel} role="dialog" aria-modal="true" aria-label="Quick actions" onKeyDown={onKey}
            initial={{ opacity: 0, y: -14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 460, damping: 36 }}
            className="panel relative w-full max-w-xl overflow-hidden rounded-2xl shadow-[0_50px_120px_-20px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4">
              <Search className="h-5 w-5 text-haze" />
              <input
                data-autofocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search events, sections, actions…"
                aria-label="Search" role="combobox" aria-expanded aria-controls="cmd-list" aria-activedescendant={`cmd-${idx}`}
                className="h-14 w-full bg-transparent text-base text-snow outline-none placeholder:text-haze"
              />
              <kbd className="hidden rounded-md border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-haze sm:block">ESC</kbd>
            </div>

            <ul id="cmd-list" role="listbox" ref={list} className="max-h-[52vh] overflow-y-auto p-2">
              {results.length === 0 && (
                <li className="px-4 py-10 text-center text-[15px] text-mist">
                  Nothing matches “{q}”. <button onClick={() => { onClose(); onAskAI(); }} className="text-sky underline underline-offset-4">Ask YuvaAI instead</button>
                </li>
              )}
              {results.map((c, i) => {
                const showGroup = c.group !== lastGroup;
                lastGroup = c.group;
                return (
                  <React.Fragment key={c.id}>
                    {showGroup && <li role="presentation" className="px-3 pb-1 pt-3 text-xs font-medium text-haze first:pt-1">{c.group}</li>}
                    <li role="option" id={`cmd-${i}`} data-i={i} aria-selected={i === idx}
                        onMouseMove={() => setIdx(i)} onClick={c.run}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 ${i === idx ? "bg-white/[0.08]" : ""}`}>
                      <span className="text-mist">{c.icon}</span>
                      <span className="min-w-0 flex-1 truncate text-[15px] text-snow">{c.label}</span>
                      {c.hint && <span className="hidden max-w-[40%] truncate text-xs text-haze sm:block">{c.hint}</span>}
                      {i === idx && <CornerDownLeft className="h-3.5 w-3.5 text-haze" />}
                    </li>
                  </React.Fragment>
                );
              })}
            </ul>
            <div className="flex items-center gap-4 border-t border-white/10 px-4 py-2.5 text-xs text-haze">
              <span><kbd className="font-mono">↑↓</kbd> move</span>
              <span><kbd className="font-mono">↵</kbd> open</span>
              <span className="ml-auto hidden sm:block">Tip: press <kbd className="font-mono">/</kbd> anywhere</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
