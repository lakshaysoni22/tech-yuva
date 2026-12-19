import React, {
  createContext, forwardRef, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type AnchorHTMLAttributes, type MouseEvent, type ReactNode,
} from "react";
import { flushSync } from "react-dom";

/**
 * Tiny History-API router. The Express server already falls back to
 * index.html for every GET, so real URLs (/events/slug) work on refresh.
 * Route changes use the View Transitions API where the browser has it.
 */

interface Loc { path: string; hash: string }
interface NavOpts { replace?: boolean; scroll?: boolean }
interface RouterCtx { loc: Loc; navigate: (to: string, opts?: NavOpts) => void }

const read = (): Loc => ({
  path: window.location.pathname.replace(/\/+$/, "") || "/",
  hash: window.location.hash,
});

const Ctx = createContext<RouterCtx>({ loc: { path: "/", hash: "" }, navigate: () => {} });
export const useRouter = () => useContext(Ctx);

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function scrollToHash(hash: string, tries = 24) {
  if (!hash || hash === "#") return;
  const id = decodeURIComponent(hash.slice(1));
  const attempt = (left: number) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
    } else if (left > 0) {
      setTimeout(() => attempt(left - 1), 50); // lazy sections may not be mounted yet
    }
  };
  attempt(tries);
}

export function RouterProvider({ children }: { children: ReactNode }) {
  const [loc, setLoc] = useState<Loc>(read);
  const first = useRef(true);

  useEffect(() => {
    const onPop = () => setLoc(read());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((to: string, opts: NavOpts = {}) => {
    const url = new URL(to, window.location.origin);
    if (url.origin !== window.location.origin) { window.location.href = to; return; }

    const apply = () => {
      const target = url.pathname + url.search + url.hash;
      const current = window.location.pathname + window.location.search + window.location.hash;
      if (target !== current) {
        window.history[opts.replace ? "replaceState" : "pushState"]({}, "", target);
      }
      setLoc(read());
    };

    const pathChanged = url.pathname.replace(/\/+$/, "") !== window.location.pathname.replace(/\/+$/, "");
    const vt = (document as any).startViewTransition?.bind(document);
    if (pathChanged && vt && !prefersReducedMotion()) {
      vt(() => { flushSync(apply); });
    } else {
      apply();
    }
  }, []);

  // Scroll management: top on new page, anchor on hash.
  useEffect(() => {
    if (first.current) {
      first.current = false;
      if (loc.hash) scrollToHash(loc.hash);
      return;
    }
    if (loc.hash) scrollToHash(loc.hash);
    else window.scrollTo({ top: 0, behavior: "auto" });
  }, [loc.path, loc.hash]);

  const value = useMemo(() => ({ loc, navigate }), [loc, navigate]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> { to: string }

/** Internal link that doesn't reload the page (opens normally with ⌘/ctrl-click). */
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ to, onClick, children, ...rest }, ref) {
  const { navigate } = useRouter();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (rest.target && rest.target !== "_self") return;
    e.preventDefault();
    navigate(to);
  };
  return <a ref={ref} href={to} onClick={handle} {...rest}>{children}</a>;
});

export type RouteMatch =
  | { name: "home" }
  | { name: "events" }
  | { name: "event"; slug: string }
  | { name: "portal" }
  | { name: "admin" }
  | { name: "notfound" };

export function matchRoute(path: string): RouteMatch {
  if (path === "/") return { name: "home" };
  if (path === "/events") return { name: "events" };
  const ev = path.match(/^\/events\/([^/]+)$/);
  if (ev) return { name: "event", slug: decodeURIComponent(ev[1]) };
  if (path === "/portal") return { name: "portal" };
  if (path === "/admin") return { name: "admin" };
  return { name: "notfound" };
}
