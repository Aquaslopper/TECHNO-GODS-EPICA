import type { SimulacronState } from "../simulacron/useSimulacron";
import { groupSentences, proseify } from "../lib/prose";
import { cn } from "../lib/cn";

/** What kind of moment is this? Said the way the world would say it. */
export function momentLabel(s: SimulacronState): string {
  if (s.silenced) return "Stillness";
  switch (s.heuristic) {
    case "go":
      return s.egoShifted ? "Carried to the horizon" : "Arrival";
    case "do":
      return s.lastRelic ? `Examining · ${s.lastRelic}` : "Doing";
    case "want":
      return s.lastRelic ? `Reaching · ${s.lastRelic}` : "Reaching";
    case "hear":
      return `A voice · ${s.current.npc.name}`;
    case "dream":
      return "Dream";
  }
}

/** The simulacron's voice for the current moment: label, text, typewriter cursor. */
export default function Narration({
  s,
  size = "page",
  secretNote,
}: {
  s: SimulacronState;
  size?: "page" | "card";
  secretNote?: boolean;
}) {
  const text = proseify(s.displayed);
  const groups = groupSentences(text, 8);
  const body =
    size === "card"
      ? "font-prose text-[1.15rem] leading-[1.65] text-bone/90 sm:text-[1.22rem]"
      : "font-prose text-[1.12rem] leading-[1.65] text-bone/90 sm:text-[1.36rem] sm:leading-[1.75]";

  return (
    <>
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", s.streaming ? "animate-pulse bg-gold" : "bg-white/25")} />
          <span className="truncate font-mono text-[10px] uppercase tracking-[0.22em] text-white/45">{momentLabel(s)}</span>
        </div>
        {s.streaming && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              s.skipStream();
            }}
            className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-white/35 transition hover:text-white/80"
          >
            skip ›
          </button>
        )}
      </div>

      {s.silenced ? (
        <div className="animate-fade flex flex-col items-center gap-5 py-8 text-center">
          <div className="animate-breathe h-14 w-14 rounded-full border border-white/30 bg-white/[0.04]" />
          <p className="max-w-xs font-prose text-[1.2rem] italic leading-relaxed text-white/55">
            No words. The page stays empty and the breath goes on.
          </p>
          {secretNote && (
            <p className="animate-rise max-w-xs font-prose text-[1.1rem] italic text-gold/80">
              And at the edge of the painting, something glints.
            </p>
          )}
        </div>
      ) : text ? (
        <div key={s.passageKey} className="animate-fade space-y-5">
          {groups.map((g, gi) => (
            <p key={gi} className={body}>
              {g.join(" ")}
              {s.streaming && gi === groups.length - 1 && (
                <span className="cursor-blink ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[0.2em] bg-gold/80" />
              )}
            </p>
          ))}
        </div>
      ) : (
        <p className="font-prose text-[1.2rem] italic text-white/35">…</p>
      )}
    </>
  );
}
