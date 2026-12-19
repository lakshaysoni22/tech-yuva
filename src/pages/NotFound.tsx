import React from "react";
import Button from "../components/ui/Button";
import { useDocumentMeta } from "../hooks";

export default function NotFound() {
  useDocumentMeta("Page not found | Tech Yuva");
  return (
    <main className="relative mx-auto flex min-h-[80dvh] max-w-3xl flex-col items-center justify-center px-5 pt-28 text-center">
      <svg aria-hidden viewBox="0 0 400 60" className="mb-10 w-72 max-w-full">
        <g fill="none" strokeWidth="2" strokeLinecap="round">
          <path d="M0 30 H150" stroke="#ff8a1f" /><path d="M250 30 H400" stroke="#27c75f" />
          <path d="M150 30 l12 -14 l14 28 l14 -28 l12 14" stroke="#5cc8ff" opacity="0.9" />
        </g>
        <circle cx="150" cy="30" r="5" fill="#ff8a1f" /><circle cx="250" cy="30" r="5" fill="#27c75f" />
      </svg>
      <p className="numeral text-8xl leading-none text-snow">404</p>
      <h1 className="mt-5 font-display text-3xl font-bold text-snow">This page is not on the board.</h1>
      <p className="mt-3 max-w-[46ch] text-lg text-mist">The link may be old, or the event may have been renamed. Start from the home page or browse events.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button to="/" variant="saffron">Back to home</Button>
        <Button to="/events" variant="ghost">Browse events</Button>
      </div>
    </main>
  );
}
