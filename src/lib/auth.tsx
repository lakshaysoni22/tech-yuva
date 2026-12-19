import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { clearSession, loadSession, saveSession, type SessionUser } from "./api";
import { useRouter } from "./router";
import { useToast } from "../components/ui/Toast";

interface AuthCtx {
  user: SessionUser | null;
  isAdmin: boolean;
  loginOpen: boolean;
  openLogin: (redirectTo?: string) => void;
  closeLogin: () => void;
  completeLogin: (user: SessionUser, token: string) => void;
  logout: () => void;
}

const Ctx = createContext<AuthCtx | null>(null);

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useAuth must be used inside <AuthProvider>");
  return c;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { navigate } = useRouter();
  const toast = useToast();
  const [user, setUser] = useState<SessionUser | null>(() => loadSession()?.user ?? null);
  const [loginOpen, setLoginOpen] = useState(false);
  const [redirect, setRedirect] = useState<string | undefined>();

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    navigate("/");
    toast("Signed out");
  }, [navigate, toast]);

  // The fetch wrapper fires this when the server rejects our token.
  useEffect(() => {
    const on = () => {
      if (!loadSession()) return;
      clearSession();
      setUser(null);
      toast("Your session expired. Sign in again to continue.", "warn");
    };
    window.addEventListener("ty:session-expired", on);
    return () => window.removeEventListener("ty:session-expired", on);
  }, [toast]);

  const value = useMemo<AuthCtx>(() => ({
    user,
    isAdmin: user?.role === "admin",
    loginOpen,
    openLogin: (to) => { setRedirect(to); setLoginOpen(true); },
    closeLogin: () => setLoginOpen(false),
    completeLogin: (u, token) => {
      saveSession(token, u);
      setUser(u);
      setLoginOpen(false);
      toast(`Welcome, ${u.name?.split(" ")[0] || "builder"}`, "ok");
      navigate(redirect || (u.role === "admin" ? "/admin" : "/portal"));
    },
    logout,
  }), [user, loginOpen, redirect, navigate, toast, logout]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
