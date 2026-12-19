import React, { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, MotionConfig } from "motion/react";
import { ToastProvider } from "./components/ui/Toast";
import { RouterProvider, matchRoute, useRouter } from "./lib/router";
import { AuthProvider, useAuth } from "./lib/auth";
import { useCms } from "./lib/queries";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Preloader, { shouldPlayIntro } from "./components/layout/Preloader";
import Home from "./pages/Home";
import NotFound from "./pages/NotFound";
import type { EventItem } from "./types";

// Heavy or rarely used routes & modals: loaded on demand so the first paint stays fast.
const EventsPage = lazy(() => import("./pages/EventsPage"));
const EventDetail = lazy(() => import("./pages/EventDetail"));
const Portal = lazy(() => import("./pages/Portal"));
const Admin = lazy(() => import("./pages/Admin"));
const LoginModal = lazy(() => import("./components/layout/LoginModal"));
const PrivacyModal = lazy(() => import("./components/layout/PrivacyModal"));
const IntroVideoModal = lazy(() => import("./components/layout/IntroVideoModal"));
const EventRegisterModal = lazy(() => import("./components/EventRegisterModal"));
type PaletteProps = { open: boolean; onClose: () => void; onAskAI: () => void };
type ChatProps = { open: boolean; setOpen: (v: boolean) => void };

const PageFallback = () => (
  <div className="flex min-h-[60dvh] items-center justify-center" role="status" aria-label="Loading">
    <span className="h-9 w-9 animate-spin rounded-full border-2 border-white/15 border-t-sky" />
  </div>
);

function Shell() {
  const { loc } = useRouter();
  const { user, loginOpen } = useAuth();
  const qc = useQueryClient();
  const { data: cms } = useCms();
  const route = matchRoute(loc.path);

  const [intro, setIntro] = useState(shouldPlayIntro);
  const [palette, setPalette] = useState(false);
  const [chat, setChat] = useState(false);
  // The palette and chat widget are fetched once the browser is idle, so they never
  // compete with first paint. (Loaded in an effect rather than React.lazy because
  // lazy components mounted after load did not resume reliably in production builds.)
  const [Palette, setPaletteC] = useState<React.ComponentType<PaletteProps> | null>(null);
  const [Chat, setChatC] = useState<React.ComponentType<ChatProps> | null>(null);
  const [privacy, setPrivacy] = useState(false);
  const [video, setVideo] = useState(false);
  const [regEvent, setRegEvent] = useState<EventItem | null>(null);
  // Latch modal mounts once opened so exit animations still play smoothly.
  const [loginMounted, setLoginMounted] = useState(false);
  const [privacyMounted, setPrivacyMounted] = useState(false);
  const [videoMounted, setVideoMounted] = useState(false);
  const [regMounted, setRegMounted] = useState(false);

  useEffect(() => { if (loginOpen) setLoginMounted(true); }, [loginOpen]);
  useEffect(() => { if (privacy) setPrivacyMounted(true); }, [privacy]);
  useEffect(() => { if (video) setVideoMounted(true); }, [video]);
  useEffect(() => { if (regEvent) setRegMounted(true); }, [regEvent]);

  const openPalette = useCallback(() => setPalette(true), []);
  const openChat = useCallback((v: boolean) => setChat(v), []);

  // ⌘K / Ctrl+K opens the palette; "/" does too when you are not typing.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openPalette(); }
      else if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openPalette(); }
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [openPalette]);

  useEffect(() => {
    let off = false;
    const load = () => {
      import("./components/layout/CommandPalette").then((m) => { if (!off) setPaletteC(() => m.default); });
      import("./components/layout/YuvaAI").then((m) => { if (!off) setChatC(() => m.default); });
    };
    const ric = (window as any).requestIdleCallback as undefined | ((cb: () => void, o?: { timeout: number }) => number);
    const id = ric ? ric(load, { timeout: 2200 }) : window.setTimeout(load, 1200);
    return () => { off = true; if (ric) (window as any).cancelIdleCallback?.(id); else clearTimeout(id); };
  }, []);

  let page: React.ReactNode;
  switch (route.name) {
    case "home": page = <Home onRegister={setRegEvent} onWatch={() => setVideo(true)} />; break;
    case "events": page = <EventsPage onRegister={setRegEvent} />; break;
    case "event": page = <EventDetail slug={route.slug} onRegister={setRegEvent} />; break;
    case "portal": page = <Portal />; break;
    case "admin": page = <Admin />; break;
    default: page = <NotFound />;
  }

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-ink-950 text-snow">
      <a href="#main" className="sr-only z-[200] rounded-full bg-saffron px-5 py-2.5 font-semibold text-ink-950 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>

      <AnimatePresence>{intro && <Preloader key="intro" onDone={() => setIntro(false)} />}</AnimatePresence>

      <Navbar onSearch={openPalette} />
      <div id="main" tabIndex={-1} className="outline-none">
        <Suspense fallback={<PageFallback />}>{page}</Suspense>
      </div>
      <Footer footerText={cms?.siteSettings?.footerText} onPrivacy={() => setPrivacy(true)} />

      {Palette && <Palette open={palette} onClose={() => setPalette(false)} onAskAI={() => { setPalette(false); openChat(true); }} />}
      {Chat && <Chat open={chat} setOpen={openChat} />}

      <Suspense fallback={null}>
        {loginMounted && <LoginModal />}
        {privacyMounted && <PrivacyModal open={privacy} onClose={() => setPrivacy(false)} />}
        {videoMounted && <IntroVideoModal open={video} onClose={() => setVideo(false)} />}
        {regMounted && (
          <EventRegisterModal
            event={regEvent} isOpen={!!regEvent} onClose={() => setRegEvent(null)}
            currentUser={user as any}
            onSuccess={() => { qc.invalidateQueries({ queryKey: ["events"] }); qc.invalidateQueries({ queryKey: ["myRegistrations"] }); }}
          />
        )}
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <RouterProvider>
          <AuthProvider>
            <Shell />
          </AuthProvider>
        </RouterProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
