import React, { type ReactNode } from "react";
import { Node, HUE, type Hue } from "./Node";

interface Props {
  label: string;
  title: ReactNode;
  lead?: ReactNode;
  hue?: Hue;
  align?: "left" | "center";
  className?: string;
  action?: ReactNode;
}

/** Section opener. The ring marks the section's node on the page rail. */
export default function SectionHead({ label, title, lead, hue = "blue", align = "left", className = "", action }: Props) {
  const center = align === "center";
  return (
    <header className={`${center ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      <div className={`flex items-center gap-2.5 ${center ? "justify-center" : ""}`}>
        <Node hue={hue} />
        <span className={`text-[15px] font-semibold ${HUE[hue].text}`}>{label}</span>
      </div>
      <h2 className="mt-4 font-display text-[clamp(2rem,4.6vw,3.5rem)] font-bold leading-[1.04] tracking-[-0.03em] text-snow"
          style={{ fontVariationSettings: '"wdth" 90' }}>
        {title}
      </h2>
      {lead && <p className={`mt-5 max-w-[60ch] text-lg leading-relaxed text-mist ${center ? "mx-auto" : ""}`}>{lead}</p>}
      {action && <div className="mt-6">{action}</div>}
    </header>
  );
}
