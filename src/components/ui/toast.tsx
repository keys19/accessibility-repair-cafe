"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { IconCheck, IconClose } from "./icons";

type Toast = { id: number; message: string; tone: "done" | "error" };
type ToastApi = { toast: (message: string, tone?: Toast["tone"]) => void };

const ToastContext = createContext<ToastApi>({ toast: () => {} });

/** Small confirmations ("Saved", "Reply posted") at the bottom of the screen. Read out by screen readers. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const next = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const toast = useCallback((message: string, tone: Toast["tone"] = "done") => {
    const id = next.current++;
    setToasts((t) => [...t.slice(-2), { id, message, tone }]);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-sm px-md pb-lg"
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} onDone={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onDone }: { toast: Toast; onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, toast.tone === "error" ? 8000 : 4000);
    return () => clearTimeout(timer);
  }, [onDone, toast.tone]);
  return (
    <div className="cg-arrive pointer-events-auto flex max-w-[min(32rem,100%)] items-center gap-sm rounded-sm bg-ink py-xs pr-xs pl-md text-on-dark shadow-[0_8px_24px_rgb(35_24_21/0.28)]">
      {toast.tone === "done" ? <IconCheck size={18} /> : <span aria-hidden="true">!</span>}
      <span className="py-xs">{toast.message}</span>
      <button
        type="button"
        onClick={onDone}
        className="inline-flex min-h-target min-w-target items-center justify-center rounded-sm hover:bg-[color-mix(in_srgb,white_14%,transparent)]"
      >
        <IconClose size={16} />
        <span className="sr-only">Dismiss</span>
      </button>
    </div>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
