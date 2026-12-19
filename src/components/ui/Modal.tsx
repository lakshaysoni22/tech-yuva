import React, { useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { useEscape, useFocusTrap, useLockBody } from "../../hooks";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  width?: string;
  /** Hide the visible title row (still announced to screen readers). */
  hideTitle?: boolean;
}

export default function Modal({ open, onClose, title, children, width = "max-w-md", hideTitle }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  useLockBody(open);
  useEscape(onClose, open);
  useFocusTrap(panel, open);

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}
        >
          <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-md" onClick={onClose} aria-hidden />
          <motion.div
            ref={panel}
            role="dialog" aria-modal="true" aria-label={title}
            initial={{ opacity: 0, y: 28, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className={`panel relative max-h-[92dvh] w-full ${width} overflow-y-auto rounded-t-3xl p-6 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] sm:rounded-3xl sm:p-8`}
          >
            <button
              onClick={onClose} aria-label="Close"
              className="absolute right-4 top-4 rounded-full p-2 text-mist transition hover:bg-white/10 hover:text-snow"
            >
              <X className="h-5 w-5" />
            </button>
            {!hideTitle && <h2 className="pr-10 font-display text-2xl font-bold text-snow">{title}</h2>}
            <div className={hideTitle ? "" : "mt-5"}>{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
