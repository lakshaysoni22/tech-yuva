/**
 * Session + fetch plumbing.
 *
 * The backend authenticates admin/member routes with `Authorization: Bearer <token>`.
 * The login flow stores that token, but individual components never attached it
 * (the CMS only sent a legacy x-user-email header), so every protected call was
 * answered with 401. Instead of touching each call site we attach the token once,
 * for same-origin /api/ requests only.
 */

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  github?: string;
  role: "visitor" | "member" | "admin" | string;
  [k: string]: unknown;
}

const SESSION_KEY = "ty_session";
const LEGACY_TOKEN_KEY = "token";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // matches server-side session expiry

interface StoredSession { token: string; user: SessionUser; savedAt: number }

export function loadSession(): { token: string; user: SessionUser } | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw) as StoredSession;
    if (!s?.token || !s?.user || Date.now() - s.savedAt > SESSION_TTL_MS) {
      clearSession();
      return null;
    }
    return { token: s.token, user: s.user };
  } catch {
    return null;
  }
}

export function saveSession(token: string, user: SessionUser) {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ token, user, savedAt: Date.now() } satisfies StoredSession));
    localStorage.setItem(LEGACY_TOKEN_KEY, token);
  } catch { /* storage unavailable (private mode) — session lives in memory only */ }
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(LEGACY_TOKEN_KEY);
  } catch { /* ignore */ }
}

export function getToken(): string | null {
  try {
    return localStorage.getItem(LEGACY_TOKEN_KEY);
  } catch {
    return null;
  }
}

let installed = false;

export function installAuthFetch() {
  if (installed || typeof window === "undefined") return;
  installed = true;
  const original = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    let url = "";
    try {
      url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    } catch { /* fall through */ }

    const isApi = (() => {
      try {
        const u = new URL(url, window.location.origin);
        return u.origin === window.location.origin && u.pathname.startsWith("/api/");
      } catch { return false; }
    })();
    const isAuthRoute = url.includes("/api/auth/");
    const token = isApi ? getToken() : null;

    if (!isApi || !token) return original(input, init);

    const headers = new Headers(init?.headers || (input instanceof Request ? input.headers : undefined));
    if (!headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);

    const res = await original(input, { ...init, headers });
    if (res.status === 401 && !isAuthRoute) {
      window.dispatchEvent(new CustomEvent("ty:session-expired"));
    }
    return res;
  };
}
