import React, { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, Info, TriangleAlert } from "lucide-react";

type Kind = "info" | "ok" | "warn";
interface Item { id: number; text: string; kind: Kind }
type Push = (text: string, kind?: Kind) => void;

const Ctx = createContext<Push>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const seq = useRef(0);

  const push = useCallback<Push>((text, kind = "info") => {
    const id = ++seq.current;
    setItems((cur) => [...cur.slice(-2), { id, text, kind }]);
    setTimeout(() => setItems((cur) => cur.filter((i) => i.id !== id)), 3800);
  }, []);

  const icon = (k: Kind) =>
    k === "ok" ? <CheckCircle2 className="h-4 w-4 text-leaf" /> :
    k === "warn" ? <TriangleAlert className="h-4 w-4 text-saffron" /> :
    <Info className="h-4 w-4 text-sky" />;

  const value = useMemo(() => push, [push]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-5 z-[120] flex flex-col items-center gap-2 px-4"
      >
        <AnimatePresence>
          {items.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
              className="pointer-events-auto flex items-center gap-2.5 rounded-full border border-white/10 bg-ink-800/95 py-2.5 pl-3.5 pr-5 text-sm text-snow shadow-[0_12px_40px_-8px_rgba(0,0,0,0.7)] backdrop-blur-xl"
            >
              {icon(t.kind)}
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
