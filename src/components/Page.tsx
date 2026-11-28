import { useEffect, useRef, type ReactNode } from "react";
import type { SimulacronState } from "../simulacron/useSimulacron";
import { BOOK_META } from "../art";
import { cn } from "../lib/cn";
import Narration from "./Narration";
import { FieldNotes } from "./FieldNotes";
import { IconEye, IconListen, IconReach, IconSleep, IconStill, IconWander } from "./icons";

function Verb({
  icon,
  label,
  k,
  onClick,
  tone,
}: {
  icon: ReactNode;
  label: string;
  k: string;
  onClick: () => void;
  tone?: "dream";
}) {
  return (
    <button
      onClick={onClick}
      title={`${label} (${k})`}
      className={cn(
        "group flex min-w-0 flex-col items-center gap-0.5 rounded-lg border px-1 py-1.5 transition",
        tone === "dream"
          ? "border-gold/25 bg-gold/[0.06] text-gold hover:bg-gold/15"
          : "border-white/10 bg-white/[0.03] text-white/75 hover:border-white/25 hover:bg-white/10 hover:text-white"
      )}
    >
      {icon}
      <span className="max-w-full truncate font-mono text-[8.5px] uppercase tracking-[0.1em] sm:text-[9px]">{label}</span>
    </button>
  );
}

export default function Page({
  s,
  revealed,
  now,
  onJournal,
  onNotes,
}: {
  s: SimulacronState;
  revealed: boolean;
  now: { numeral: string; title: string; text: string } | null;
  onJournal: () => void;
  onNotes: () => void;
}) {
  const loc = s.current;
  const book = BOOK_META[loc.book];
  const scroller = useRef<HTMLDivElement>(null);
  // keep the newest words in view while the passage is being written
  useEffect(() => {
    const el = scroller.current;
    if (el && s.streaming) el.scrollTop = el.scrollHeight;
  }, [s.displayed, s.streaming]);

  // a new passage starts at the top
  useEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
  }, [s.passageKey]);

  return (
    <aside className="page-surface relative flex h-full min-h-0 flex-col border-t border-white/10 lg:border-l lg:border-t-0">
      <header className="px-5 pb-2 pt-3 sm:px-7 sm:pb-3 sm:pt-6">
        <div
          className="inline-flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.2em]"
          style={{ color: book.color, borderColor: `${book.color}55`, background: book.soft }}
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: book.color }} />
          {book.label}
        </div>
        <h1 className="mt-2 font-display text-[1.1rem] leading-[1.15] tracking-[0.06em] text-bone text-glow sm:mt-3 sm:text-[1.7rem]">
          {loc.name}
        </h1>
        <p className="mt-1.5 hidden font-prose text-[1.02rem] italic text-white/50 sm:block">
          {loc.subtitle} <span className="text-white/25">·</span> {loc.climate}
        </p>
        {now && (
          <button
            onClick={onJournal}
            className="mt-2 flex w-full items-center gap-2 text-left transition hover:opacity-90"
            title="Open the journal"
          >
            <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.22em] text-gold/80">
              Now · {now.numeral}
            </span>
            <span className="truncate font-prose text-[1rem] italic text-white/50">{now.text}</span>
          </button>
        )}
      </header>

      <div className="mx-5 h-px bg-gradient-to-r from-white/25 via-white/10 to-transparent sm:mx-7" />

      <div
        ref={scroller}
        onClick={() => s.streaming && s.skipStream()}
        className={cn("min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5", s.streaming && "cursor-pointer")}
      >
        <Narration s={s} secretNote={revealed} />
        <FieldNotes s={s} onOpen={onNotes} />
      </div>

      <div className="grid grid-cols-6 gap-1.5 border-t border-white/10 px-4 py-2.5 sm:px-6">
        <Verb icon={<IconEye className="h-4 w-4" />} label="Examine" k="E" onClick={s.doSomething} />
        <Verb icon={<IconReach className="h-4 w-4" />} label="Reach" k="R" onClick={s.wantSomething} />
        <Verb icon={<IconListen className="h-4 w-4" />} label="Listen" k="L" onClick={s.hearSomeone} />
        <Verb icon={<IconWander className="h-4 w-4" />} label="Wander" k="W" onClick={s.drift} />
        <Verb icon={<IconStill className="h-4 w-4" />} label="Still" k="S" onClick={s.still} />
        <Verb icon={<IconSleep className="h-4 w-4" />} label="Sleep" k="Z" onClick={s.enterDream} tone="dream" />
      </div>
    </aside>
  );
}
