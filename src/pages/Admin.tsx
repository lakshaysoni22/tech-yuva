import React, { useEffect, useState } from "react";
import { Shield, Terminal } from "lucide-react";
import AdminCMS from "../components/AdminCMS";
import AdminTerminal from "../components/AdminTerminal";
import Button from "../components/ui/Button";
import { useAuth } from "../lib/auth";
import { useCms, useEvents, useRefreshAll, useRegistrations } from "../lib/queries";
import { useDocumentMeta } from "../hooks";

export default function Admin() {
  const { user, isAdmin, openLogin } = useAuth();
  const { events } = useEvents();
  const regs = useRegistrations(isAdmin);
  const cms = useCms();
  const [cmsData, setCmsData] = useState<any>(cms.data ?? null);
  const refresh = useRefreshAll();
  const [view, setView] = useState<"cms" | "events">("cms");
  useDocumentMeta("Admin | Tech Yuva");

  useEffect(() => { if (!user) openLogin("/admin"); }, [user]);

  if (!isAdmin) {
    return (
      <main className="mx-auto flex min-h-[70dvh] max-w-xl flex-col items-center justify-center px-5 pt-28 text-center">
        <Shield className="h-10 w-10 text-saffron" />
        <h1 className="mt-5 font-display text-3xl font-bold text-snow">Admins only</h1>
        <p className="mt-3 text-mist">{user ? "Your account does not have admin access." : "Sign in with an admin account to manage the site."}</p>
        {!user && <Button variant="saffron" size="lg" className="mt-7" onClick={() => openLogin("/admin")}>Sign in</Button>}
        <Button to="/" variant="quiet" className="mt-2">Back to home</Button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-4 pb-10 pt-28 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl font-bold text-snow">Admin console</h1>
        <div className="flex gap-2" role="tablist" aria-label="Admin tools">
          <button role="tab" aria-selected={view === "cms"} onClick={() => setView("cms")} className={`h-10 rounded-full border px-5 text-sm font-semibold transition ${view === "cms" ? "border-sky/60 bg-blue/15 text-sky" : "border-white/15 text-mist hover:text-snow"}`}>Site content</button>
          <button role="tab" aria-selected={view === "events"} onClick={() => setView("events")} className={`flex h-10 items-center gap-2 rounded-full border px-5 text-sm font-semibold transition ${view === "events" ? "border-sky/60 bg-blue/15 text-sky" : "border-white/15 text-mist hover:text-snow"}`}><Terminal className="h-4 w-4" /> Events and attendance</button>
        </div>
      </div>
      {view === "cms" ? (
        <AdminCMS
          currentUser={user} allEvents={events} allRegistrations={regs.data ?? []}
          onTriggerRefresh={refresh} onLoginAsAdmin={() => openLogin("/admin")}
          cmsData={cmsData} setCmsData={setCmsData}
        />
      ) : (
        <AdminTerminal
          currentUser={user} allEvents={events} allRegistrations={regs.data ?? []}
          onTriggerRefresh={refresh} onLoginAsAdmin={() => openLogin("/admin")}
        />
      )}
    </main>
  );
}
