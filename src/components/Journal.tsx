import { useState } from "react";
import Modal from "./Modal";
import type { MemoryEntry } from "../simulacron/useSimulacron";
import type { Journey } from "../simulacron/useJourney";
import { LORE, WORLD } from "../simulacron/world";
import { ITEMS } from "../simulacron/items";
import { CHAPTERS, chapterDone, chapterProgress } from "../simulacron/chapters";
import { BOOK_META, PLATES } from "../art";
import { proseify } from "../lib/prose";
import { cn } from "../lib/cn";

const KIND: Record<MemoryEntry["heuristic"], string> = {
  go: "arrival",
  do: "examined",
  want: "reached",
  hear: "heard a voice",
  dream: "dreamed",
};

function Stat({ n, of, label }: { n: number; of?: number; label: string }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <div className="font-display text-2xl tracking-[0.04em] text-bone">
        {n}
        {of !== undefined && <span className="text-base text-white/30"> / {of}</span>}
      </div>
      <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/40">{label}</div>
    </div>
  );
}

export default function Journal({
  journey,
  items,
  platesFound,
  loreFound,
  memories,
  onReset,
  onClose,
}: {
  journey: Journey;
  items: Set<string>;
  platesFound: number;
  loreFound: number;
  memories: MemoryEntry[];
  onReset: () => void;
  onClose: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const view = { j: journey, items };
  const totalRelics = WORLD.reduce((n, l) => n + l.relics.length, 0);
  const firstOpen = CHAPTERS.find((c) => !chapterDone(c, view))?.id;

  return (
    <Modal eyebrow="the journey so far" title="The Journal" onClose={onClose} maxWidth="max-w-5xl">
      <div className="p-4 sm:p-7">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          <Stat n={journey.visited.length} of={WORLD.length} label="places" />
          <Stat n={platesFound} of={PLATES.length} label="plates" />
          <Stat n={loreFound} of={LORE.length} label="fragments" />
          <Stat n={items.size} of={ITEMS.length} label="found" />
          <Stat n={journey.relics.length} of={totalRelics} label="examined" />
          <Stat n={journey.heard.length} of={WORLD.length} label="voices" />
          <Stat n={journey.dreams} label="dreams" />
        </div>

        <h3 className="mt-9 font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">the chapters</h3>
        <p className="mt-1 font-prose text-[1.08rem] italic text-white/45">
          Take them in any order. The first one still open is the one the simulacron points to.
        </p>
        <ol className="mt-4 grid grid-cols-1 gap-3 lg:grid-cols-2">
          {CHAPTERS.map((c) => {
            const done = chapterDone(c, view);
            const [have, total] = chapterProgress(c, view);
            const meta = BOOK_META[c.book];
            return (
              <li
                key={c.id}
                className={cn(
                  "rounded-xl border p-4 sm:p-5",
                  c.id === firstOpen ? "border-gold/40 bg-gold/[0.04]" : "border-white/10 bg-white/[0.02]"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.26em]" style={{ color: meta.color }}>
                      Chapter {c.numeral} {c.id === firstOpen && <span className="text-gold">· now</span>}
                    </div>
                    <h4 className="mt-0.5 font-display text-[1.02rem] tracking-[0.05em] text-bone">{c.title}</h4>
                    <p className="mt-0.5 font-prose text-[1rem] italic text-white/40">{c.hint}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tracking-[0.14em] text-white/45">
                    {have}/{total}
                  </span>
                </div>
                <div className="mt-3 h-1 overflow-hidden rounded bg-white/10">
                  <div
                    className="h-full transition-all duration-700"
                    style={{ width: `${(have / total) * 100}%`, background: meta.color }}
                  />
                </div>
                <ul className="mt-3 space-y-1">
                  {c.objectives.map((o) => {
                    const ok = o.done(view);
                    return (
                      <li
                        key={o.text}
                        className={cn("flex items-start gap-2 font-prose text-[1.02rem]", ok ? "text-white/40 line-through" : "text-bone/80")}
                      >
                        <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", ok ? "bg-gold" : "border border-white/40")} />
                        {o.text}
                      </li>
                    );
                  })}
                </ul>
                {done && <p className="mt-4 font-prose text-[1.05rem] italic leading-relaxed text-bone/70">{c.reward}</p>}
              </li>
            );
          })}
        </ol>

        <h3 className="mt-10 font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">this sitting, most recent first</h3>
        {memories.length === 0 ? (
          <p className="mt-4 font-prose text-[1.15rem] italic text-white/40">Nothing yet. Walk somewhere.</p>
        ) : (
          <ol className="mt-4 space-y-4">
            {memories.map((m, i) => (
              <li key={i} className="rounded-xl border border-white/10 bg-white/[0.025] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] uppercase tracking-[0.22em] text-white/40">
                  <span className="text-gold/80">{m.locationName}</span>
                  <span>{KIND[m.heuristic]}</span>
                </div>
                <p className="mt-2 font-prose text-[1.12rem] leading-relaxed text-bone/80">{proseify(m.excerpt)}</p>
              </li>
            ))}
          </ol>
        )}

        <div className="mt-10 border-t border-white/10 pt-5">
          {confirm ? (
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-prose text-[1.05rem] italic text-white/55">Forget every plate, fragment and find?</span>
              <button
                onClick={() => {
                  onReset();
                  setConfirm(false);
                }}
                className="rounded-full border border-blood/50 bg-blood/10 px-4 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-blood hover:bg-blood/20"
              >
                forget
              </button>
              <button
                onClick={() => setConfirm(false)}
                className="rounded-full border border-white/15 px-4 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.18em] text-white/60 hover:bg-white/10"
              >
                keep
              </button>
            </div>
          ) : (
            <button
              onClick={() => setConfirm(true)}
              className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/30 transition hover:text-white/70"
            >
              begin the journey again
            </button>
          )}
        </div>
      </div>
    </Modal>
  );
}
