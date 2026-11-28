import { useEffect, type ReactNode } from "react";
import { cn } from "../lib/cn";

interface Props {
  eyebrow: string;
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
  aside?: ReactNode;
}

/** Shared shell for the Atlas, the Plates, the Codex and the Journal. */
export default function Modal({ eyebrow, title, onClose, children, maxWidth = "max-w-6xl", aside }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="animate-fade fixed inset-0 z-50 flex items-stretch justify-center bg-black/70 backdrop-blur-md sm:p-5"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "animate-rise relative flex w-full flex-col overflow-hidden border-white/10 bg-[#07090d]/95 shadow-[0_30px_120px_rgba(0,0,0,0.8)] sm:rounded-2xl sm:border",
          maxWidth
        )}
      >
        <header className="flex items-center justify-between gap-4 border-b border-white/10 px-5 py-3.5 sm:px-7">
          <div className="min-w-0">
            <div className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">{eyebrow}</div>
            <h2 className="truncate font-display text-lg tracking-[0.12em] text-bone sm:text-xl">{title}</h2>
          </div>
          <div className="flex items-center gap-3">
            {aside}
            <button
              onClick={onClose}
              className="rounded-full border border-white/15 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              close · esc
            </button>
          </div>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
