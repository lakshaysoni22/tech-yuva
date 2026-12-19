import React from "react";

export type Hue = "blue" | "saffron" | "leaf";

export const HUE = {
  blue:    { text: "text-sky",          hover: "group-hover:text-sky",     bg: "bg-blue/15",    border: "border-blue/40",    solid: "#2f8cff", glow: "rgba(47,140,255,0.55)",  spot: "" },
  saffron: { text: "text-saffron",      hover: "group-hover:text-saffron", bg: "bg-saffron/15", border: "border-saffron/40", solid: "#ff8a1f", glow: "rgba(255,138,31,0.5)",   spot: "spot-saffron" },
  leaf:    { text: "text-leaf",         hover: "group-hover:text-leaf",    bg: "bg-leaf/15",    border: "border-leaf/40",    solid: "#27c75f", glow: "rgba(39,199,95,0.5)",    spot: "spot-leaf" },
} as const;

/**
 * The circuit node from the logo: a ring with a dot inside.
 * Used as the marker for every section and as the stops on the page rail.
 */
export function Node({ hue = "blue", size = 18, lit = true }: { hue?: Hue; size?: number; lit?: boolean }) {
  const c = HUE[hue].solid;
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" aria-hidden className="shrink-0">
      <circle cx="10" cy="10" r="8" fill="none" stroke={c} strokeWidth="1.6" opacity={lit ? 1 : 0.4} />
      <circle cx="10" cy="10" r="3.4" fill={c} opacity={lit ? 1 : 0.4} />
    </svg>
  );
}
