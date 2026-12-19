import React from "react";

interface TechYuvaLogoProps {
  className?: string;
  size?: number | string;
  /** Kept for API compatibility with older callers. */
  animated?: boolean;
  /** Above-the-fold logos load eagerly with high priority. */
  priority?: boolean;
  /** Soft neon bloom behind the emblem. */
  glow?: boolean;
  alt?: string;
}

/**
 * The Tech Yuva emblem, unchanged. Only the delivery differs: the same artwork
 * is served as responsive WebP (96 / 192 / 512 / 1024px) with the original PNG as fallback.
 */
export default function TechYuvaLogo({
  className = "",
  size = "100%",
  priority = false,
  glow = false,
  alt = "Tech Yuva",
}: TechYuvaLogoProps) {
  const dimension = typeof size === "number" ? `${size}px` : size;
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${className}`}
      style={{ width: dimension, height: dimension }}
    >
      {glow && (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-[-12%] rounded-full opacity-70 blur-2xl"
          style={{ background: "radial-gradient(circle, rgba(47,140,255,0.55) 0%, rgba(47,140,255,0) 65%)" }}
        />
      )}
      <picture className="relative block h-full w-full">
        <source
          type="image/webp"
          srcSet="/tech-yuva-logo-96.webp 96w, /tech-yuva-logo-192.webp 192w, /tech-yuva-logo-512.webp 512w, /tech-yuva-logo-1024.webp 1024w"
          sizes={typeof size === "number" ? `${size}px` : "(min-width: 1024px) 460px, 80vw"}
        />
        <img
          src="/tech-yuva-logo.png"
          alt={alt}
          width={1024}
          height={1024}
          draggable={false}
          loading={priority ? "eager" : "lazy"}
          decoding={priority ? "sync" : "async"}
          {...(priority ? { fetchPriority: "high" as const } : {})}
          className="block h-full w-full object-contain"
        />
      </picture>
    </span>
  );
}
