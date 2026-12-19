import React, { useEffect, useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "motion/react";
import { LayoutDashboard, LogIn, LogOut, Menu, Search, ShieldCheck, X } from "lucide-react";
import TechYuvaLogo from "../TechYuvaLogo";
import Button from "../ui/Button";
import { Link, useRouter } from "../../lib/router";
import { useAuth } from "../../lib/auth";
import { NAV_LINKS, SITE } from "../../lib/content";
import { useEscape, useLockBody, useScrollSpy } from "../../hooks";

const IDS = NAV_LINKS.map((l) => l.id);

export default function Navbar({ onSearch }: { onSearch: () => void }) {
  const { loc } = useRouter();
  const { user, isAdmin, openLogin, logout } = useAuth();
  const onHome = loc.path === "/";
  const spy = useScrollSpy(IDS, onHome);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useLockBody(open);
  useEscape(() => setOpen(false), open);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => setOpen(false), [loc.path, loc.hash]);

  // Active item: scroll-spy on the home page, route match elsewhere.
  const active = onHome ? spy : loc.path.startsWith("/events") ? "events" : null;
  const href = (id: string) => (onHome ? `#${id}` : `/#${id}`);
  const goto = (e: React.MouseEvent, id: string) => {
    if (!onHome) return; // normal Link navigation to /#id
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <>
      <div className="tricolor fixed inset-x-0 top-0 z-[70] h-[3px]" aria-hidden />
      <header className="fixed inset-x-0 top-[3px] z-[95] px-3 pt-3 sm:px-5">
        <nav
          aria-label="Primary"
          className={`mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-full border py-2 pl-3 pr-2 transition-[background-color,border-color,box-shadow] duration-300 sm:pl-4 ${
            scrolled || open
              ? "border-white/10 bg-ink-900/92 shadow-[0_18px_50px_-18px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
              : "border-transparent bg-transparent"
          }`}
        >
          <Link to="/" aria-label="Tech Yuva home" className="group flex items-center gap-2.5 rounded-full pr-2">
            <TechYuvaLogo size={44} priority className="transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110" />
            <span className="whitespace-nowrap font-display text-[19px] font-bold tracking-[-0.02em] text-snow">
              Tech <span className="text-tri">Yuva</span>
            </span>
          </Link>

          <LayoutGroup id="nav">
            <ul className="hidden items-center gap-0.5 lg:flex">
              {NAV_LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={href(l.id)}
                    onClick={(e) => goto(e, l.id)}
                    className={`relative block rounded-full px-4 py-2 text-[15px] font-medium transition-colors ${active === l.id ? "text-snow" : "text-mist hover:text-snow"}`}
                  >
                    {active === l.id && (
                      <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white/[0.08] ring-1 ring-inset ring-white/10"
                                   transition={{ type: "spring", stiffness: 420, damping: 36 }} />
                    )}
                    <span className="relative">{l.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </LayoutGroup>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onSearch}
              aria-label="Search and quick actions"
              className="hidden h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] pl-3.5 pr-2.5 text-sm text-mist transition hover:border-white/25 hover:text-snow sm:flex"
            >
              <Search className="h-4 w-4" />
              <span className="hidden xl:inline">Search</span>
              <kbd className="rounded-md border border-white/10 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-haze">⌘K</kbd>
            </button>
            <button onClick={onSearch} aria-label="Search" className="flex h-10 w-10 items-center justify-center rounded-full text-mist hover:bg-white/10 hover:text-snow sm:hidden">
              <Search className="h-[18px] w-[18px]" />
            </button>

            {user ? (
              <div className="hidden items-center gap-1 md:flex">
                <Link to={isAdmin ? "/admin" : "/portal"} className="flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-medium text-mist transition hover:bg-white/10 hover:text-snow">
                  {isAdmin ? <ShieldCheck className="h-4 w-4 text-saffron" /> : <LayoutDashboard className="h-4 w-4 text-sky" />}
                  {isAdmin ? "Admin" : "Portal"}
                </Link>
                <button onClick={logout} aria-label="Sign out" className="flex h-10 w-10 items-center justify-center rounded-full text-haze transition hover:bg-white/10 hover:text-snow">
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <button onClick={() => openLogin()} className="hidden h-10 items-center gap-2 rounded-full px-3.5 text-sm font-medium text-mist transition hover:bg-white/10 hover:text-snow md:flex">
                <LogIn className="h-4 w-4" /> Sign in
              </button>
            )}

            <span className="hidden sm:inline-flex"><Button href={SITE.whatsapp} variant="saffron" size="sm" magnetic className="h-10">Join the community</Button></span>

            <button
              onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? "Close menu" : "Open menu"}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.06] text-snow lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="fixed inset-0 z-[85] flex flex-col bg-ink-950 px-6 pb-8 pt-28 backdrop-blur-2xl lg:hidden"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}
          >
            <ul className="flex flex-1 flex-col justify-center gap-1">
              {NAV_LINKS.map((l, i) => (
                <motion.li key={l.id} initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }}
                           transition={{ delay: 0.06 + i * 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}>
                  <a href={href(l.id)} onClick={(e) => { goto(e, l.id); setOpen(false); }}
                     className={`block py-2 font-display text-[2.6rem] font-bold leading-tight tracking-[-0.03em] ${active === l.id ? "text-tri" : "text-snow"}`}>
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="space-y-3">
              <Button href={SITE.whatsapp} variant="saffron" size="lg" className="w-full">Join the community</Button>
              {user ? (
                <div className="grid grid-cols-2 gap-3">
                  <Button to={isAdmin ? "/admin" : "/portal"} variant="ghost" size="lg">{isAdmin ? "Admin" : "Portal"}</Button>
                  <Button variant="ghost" size="lg" onClick={() => { setOpen(false); logout(); }}>Sign out</Button>
                </div>
              ) : (
                <Button variant="ghost" size="lg" className="w-full" onClick={() => { setOpen(false); openLogin(); }}>Sign in</Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
