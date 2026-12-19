import React, { useState } from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { Link } from "../../lib/router";

const STYLE = {
  urgent:  { cls: "border-red-400/40 bg-red-500/10 text-red-100", Icon: AlertTriangle },
  warning: { cls: "border-saffron/40 bg-saffron/10 text-saffron-soft", Icon: AlertTriangle },
  success: { cls: "border-leaf/40 bg-leaf/10 text-leaf-soft", Icon: CheckCircle2 },
  info:    { cls: "border-blue/40 bg-blue/10 text-sky", Icon: Info },
} as const;

/** CMS announcement. Dismissal is remembered per message for the session. */
export default function Announcement({ items }: { items?: any[] }) {
  const a = (items ?? []).find((x) => x?.enabled && x?.message);
  const key = a ? `ty_ann_${a.id ?? a.message}` : "";
  const [hidden, setHidden] = useState(() => {
    try { return !!key && sessionStorage.getItem(key) === "1"; } catch { return false; }
  });
  if (!a || hidden) return null;

  const s = STYLE[(a.type as keyof typeof STYLE) in STYLE ? (a.type as keyof typeof STYLE) : "info"];
  const link: string | undefined = a.targetLink;
  const internal = link?.startsWith("/") || link?.startsWith("#");
  const body = <span className="font-medium">{a.message}</span>;

  return (
    <div role="status" className={`fixed left-1/2 top-[5.25rem] z-40 flex w-[calc(100%-2rem)] max-w-3xl -translate-x-1/2 items-center gap-3 rounded-2xl border bg-ink-900/90 px-4 py-3 text-[15px] shadow-2xl backdrop-blur-xl ${s.cls}`}>
      <s.Icon className="h-5 w-5 shrink-0" />
      <div className="min-w-0 flex-1">
        {link
          ? internal
            ? <Link to={link} className="underline-offset-4 hover:underline">{body}</Link>
            : <a href={link} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">{body}</a>
          : body}
      </div>
      <button
        onClick={() => { setHidden(true); try { sessionStorage.setItem(key, "1"); } catch { /* ignore */ } }}
        aria-label="Dismiss announcement" className="rounded-full p-1.5 transition hover:bg-white/10"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
