import { useEffect, useState } from "react";
import Modal from "./Modal";
import { BOOK_META, PLATES, type BookId, type PlateId } from "../art";
import { cn } from "../lib/cn";

type Filter = "all" | BookId;

export default function Plates({
  unlocked,
  canGo,
  onGo,
  onClose,
}: {
  unlocked: Set<PlateId>;
  canGo: (id: string) => boolean;
  onGo: (id: string) => void;
  onClose: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<PlateId | null>(null);

  const list = PLATES.filter((p) => filter === "all" || p.book === filter);
  const plate = open ? PLATES.find((p) => p.id === open) : null;

  // Esc closes the big view first, then the gallery
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        setOpen(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const tabs: { id: Filter; label: string; color?: string }[] = [
    { id: "all", label: "All plates" },
    { id: 1, label: "The Many-Colored Land", color: BOOK_META[1].color },
    { id: 2, label: "Hyperion", color: BOOK_META[2].color },
    { id: 0, label: "Convergence", color: BOOK_META[0].color },
  ];

  return (
    <Modal
      eyebrow="what the simulacron produces"
      title="The Plates"
      onClose={onClose}
      aside={
        <span className="hidden font-mono text-[11px] tracking-[0.2em] text-white/45 sm:inline">
          {unlocked.size} / {PLATES.length}
        </span>
      }
    >
      <div className="p-4 sm:p-7">
        <p className="max-w-2xl font-prose text-[1.15rem] italic leading-relaxed text-white/55">
          Every place the simulation dreams is painted once, the first time you stand in it. The rest stays dark until
          you walk there.
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={String(t.id)}
              onClick={() => setFilter(t.id)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] transition",
                filter === t.id ? "bg-white/10 text-white" : "border-white/10 text-white/50 hover:text-white/85"
              )}
              style={filter === t.id && t.color ? { borderColor: t.color, color: t.color } : undefined}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const got = unlocked.has(p.id);
            const bk = BOOK_META[p.book];
            return (
              <button
                key={p.id}
                disabled={!got}
                onClick={() => setOpen(p.id)}
                className={cn(
                  "group relative overflow-hidden rounded-xl border text-left transition",
                  got
                    ? "border-white/15 hover:border-white/45 hover:shadow-[0_12px_50px_rgba(0,0,0,0.6)]"
                    : "cursor-default border-white/8"
                )}
              >
                <div className="relative aspect-[3/2] bg-black">
                  <img
                    src={p.src}
                    alt={got ? p.title : "an unseen plate"}
                    className={cn(
                      "h-full w-full object-cover transition duration-700",
                      got ? "group-hover:scale-[1.05]" : "scale-110 blur-xl brightness-[0.22] grayscale"
                    )}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                  {!got && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center">
                      <div className="font-display text-xl tracking-[0.2em] text-white/40">{p.numeral}</div>
                      <div className="font-prose text-[1.02rem] italic text-white/45">{p.hint}</div>
                    </div>
                  )}
                  {got && (
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <div className="flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.24em]" style={{ color: bk.color }}>
                        <span>Plate {p.numeral}</span>
                        <span className="text-white/25">·</span>
                        <span className="text-white/45">{bk.short}</span>
                      </div>
                      <div className="mt-1 font-display text-[0.98rem] leading-snug tracking-[0.04em] text-bone">{p.title}</div>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {plate && (
        <div
          className="animate-fade fixed inset-0 z-[60] flex flex-col bg-black/95"
          onClick={() => setOpen(null)}
        >
          <div className="relative min-h-0 flex-1" onClick={(e) => e.stopPropagation()}>
            <img src={plate.src} alt={plate.title} className="absolute inset-0 h-full w-full object-contain" />
          </div>
          <div className="border-t border-white/10 bg-black px-5 py-4 sm:px-10" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto flex max-w-5xl flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <div
                  className="font-mono text-[10px] uppercase tracking-[0.28em]"
                  style={{ color: BOOK_META[plate.book].color }}
                >
                  Plate {plate.numeral} · {BOOK_META[plate.book].label}
                </div>
                <div className="mt-1 font-display text-xl tracking-[0.06em] text-bone">{plate.title}</div>
                <p className="mt-1.5 max-w-2xl font-prose text-[1.1rem] italic leading-snug text-white/60">{plate.caption}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                {plate.id !== "dream" && canGo(plate.id) && (
                  <button
                    onClick={() => onGo(plate.id)}
                    className="rounded-full border border-gold/50 bg-gold/10 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-gold transition hover:bg-gold/20"
                  >
                    walk there
                  </button>
                )}
                <button
                  onClick={() => setOpen(null)}
                  className="rounded-full border border-white/20 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/70 transition hover:bg-white/10"
                >
                  back
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
