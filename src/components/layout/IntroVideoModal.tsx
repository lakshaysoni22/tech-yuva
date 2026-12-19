import React from "react";
import Modal from "../ui/Modal";

/** The original cinematic intro, kept — but only fetched when someone presses play. */
export default function IntroVideoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Tech Yuva intro" width="max-w-4xl" hideTitle>
      <div className="-m-2 overflow-hidden rounded-2xl bg-black sm:-m-3">
        {open && (
          <video
            src="/loading-screen.mp4" controls autoPlay playsInline preload="auto"
            className="aspect-video w-full" aria-label="Tech Yuva intro film"
          />
        )}
      </div>
    </Modal>
  );
}
