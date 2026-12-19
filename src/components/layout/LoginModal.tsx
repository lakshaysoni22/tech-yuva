import React, { useEffect, useState } from "react";
import { Loader2, Mail, ShieldCheck } from "lucide-react";
import Modal from "../ui/Modal";
import { useAuth } from "../../lib/auth";

/** Two-step sign-in: email, then the sign-in code. Same endpoints as before. */
export default function LoginModal() {
  const { loginOpen, closeLogin, completeLogin } = useAuth();
  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loginOpen) return;
    setStep("email"); setOtp(""); setError(""); setBusy(false);
  }, [loginOpen]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setBusy(true);
    try {
      if (step === "email") {
        const res = await fetch("/api/auth/login", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim() }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok) setStep("otp");
        else setError(data.error || "We couldn't start sign-in. Check the email and try again.");
      } else {
        const res = await fetch("/api/auth/verify", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), otp: otp.trim() }),
        });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.user && data.token) completeLogin(data.user, data.token);
        else setError(data.error || "That code didn't work. Check it and try again.");
      }
    } catch {
      setError("Can't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  const field =
    "mt-2 w-full rounded-xl border border-white/10 bg-ink-950/70 px-4 py-3.5 text-base text-snow placeholder:text-haze " +
    "outline-none transition focus:border-sky/70 focus:ring-4 focus:ring-sky/15";

  return (
    <Modal open={loginOpen} onClose={closeLogin} title={step === "email" ? "Sign in to Tech Yuva" : "Enter your code"}>
      <p className="-mt-2 mb-6 text-[15px] text-mist">
        {step === "email"
          ? "Use your email to open the member portal. First time here? We'll create your profile."
          : <>Enter your sign-in code for <span className="text-snow">{email}</span>.</>}
      </p>
      <form onSubmit={submit} noValidate className="space-y-5">
        {step === "email" ? (
          <label className="block text-sm font-medium text-snow">
            Email address
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 mt-1 h-4 w-4 -translate-y-1/2 text-haze" />
              <input
                data-autofocus type="email" inputMode="email" autoComplete="email" required
                value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@college.edu" className={`${field} pl-11`}
              />
            </div>
          </label>
        ) : (
          <label className="block text-sm font-medium text-snow">
            Sign-in code
            <div className="relative">
              <ShieldCheck className="pointer-events-none absolute left-4 top-1/2 mt-1 h-4 w-4 -translate-y-1/2 text-haze" />
              <input
                data-autofocus autoComplete="one-time-code" maxLength={64} required type="password"
                value={otp} onChange={(e) => setOtp(e.target.value)}
                placeholder="Enter code" className={`${field} pl-11 font-mono`}
              />
            </div>
          </label>
        )}

        {error && <p role="alert" className="rounded-lg border border-red-400/25 bg-red-400/10 px-3.5 py-2.5 text-sm text-red-300">{error}</p>}

        <button
          type="submit" disabled={busy || (step === "email" ? !email.includes("@") : otp.length < 6)}
          className="btn-sheen relative flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-full bg-gradient-to-b from-sky to-blue font-semibold text-ink-950 transition disabled:opacity-50"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" />}
          {step === "email" ? "Continue" : "Sign in"}
        </button>

        {step === "otp" && (
          <button type="button" onClick={() => { setStep("email"); setOtp(""); setError(""); }}
                  className="mx-auto block text-sm text-mist underline-offset-4 hover:text-snow hover:underline">
            Use a different email
          </button>
        )}
      </form>
    </Modal>
  );
}
