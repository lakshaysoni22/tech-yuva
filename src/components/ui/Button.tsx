import React, { type ButtonHTMLAttributes, type ReactNode } from "react";
import { Link } from "../../lib/router";
import { useMagnetic } from "../../hooks";

type Variant = "saffron" | "blue" | "ghost" | "quiet";
type Size = "sm" | "md" | "lg";

const base =
  "group/btn relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold " +
  "transition-[background,border-color,color,box-shadow,transform] duration-300 select-none " +
  "disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]";

const variants: Record<Variant, string> = {
  saffron:
    "btn-sheen bg-gradient-to-b from-saffron-soft to-saffron text-ink-950 " +
    "shadow-[0_0_0_1px_rgba(255,176,102,0.5),0_10px_30px_-8px_rgba(255,138,31,0.55)] " +
    "hover:shadow-[0_0_0_1px_rgba(255,176,102,0.8),0_14px_40px_-8px_rgba(255,138,31,0.75)]",
  blue:
    "btn-sheen bg-gradient-to-b from-sky to-blue text-ink-950 " +
    "shadow-[0_0_0_1px_rgba(92,200,255,0.5),0_10px_30px_-8px_rgba(47,140,255,0.6)] " +
    "hover:shadow-[0_0_0_1px_rgba(92,200,255,0.9),0_14px_40px_-8px_rgba(47,140,255,0.8)]",
  ghost:
    "border border-white/15 bg-white/[0.04] text-snow backdrop-blur-md hover:border-sky/60 hover:bg-white/[0.08]",
  quiet: "text-mist hover:text-snow",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-6 text-sm",
  lg: "h-14 px-8 text-base",
};

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> {
  variant?: Variant;
  size?: Size;
  /** Internal route (client-side) */
  to?: string;
  /** External URL (opens in a new tab) */
  href?: string;
  magnetic?: boolean;
  className?: string;
  children: ReactNode;
}

export default function Button({
  variant = "ghost", size = "md", to, href, magnetic = false, className = "", children, ...rest
}: Props) {
  const mag = useMagnetic<any>(0.22);
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  const ref = magnetic ? mag : undefined;

  if (to) return <Link ref={ref as any} to={to} className={cls}>{children}</Link>;
  if (href) {
    const external = /^https?:/.test(href);
    return (
      <a
        ref={ref as any}
        href={href}
        className={cls}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {children}
      </a>
    );
  }
  return <button ref={ref as any} type="button" className={cls} {...rest}>{children}</button>;
}
