"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";

type Toast = { id: number; text: string; bad: boolean };
const Ctx = createContext<(text: string, bad?: boolean) => void>(() => {});
export const useToast = () => useContext(Ctx);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<Toast[]>([]);
  const push = useCallback((text: string, bad = false) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x.slice(-2), { id, text, bad }]);
    setTimeout(() => setItems((x) => x.filter((t) => t.id !== id)), 4000);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex flex-col items-end gap-2">
        {items.map((t) => (
          <div key={t.id} className="rise panel flex max-w-sm items-center gap-2 px-4 py-3 text-sm shadow-2xl">
            {t.bad ? <CircleAlert className="size-4 shrink-0 text-red-300" /> : <CircleCheck className="size-4 shrink-0 text-brand-light" />}{t.text}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
/** Runs a data action and reports the outcome. */
export function useAction() {
  const toast = useToast();
  return useCallback(async <R,>(fn: () => Promise<R>, success: string | ((r: R) => string)) => {
    try { const r = await fn(); toast(typeof success === "function" ? success(r) : success); return true; }
    catch (e) { toast(e instanceof Error ? e.message : "Something went wrong.", true); return false; }
  }, [toast]);
}
