import { useState } from "react";
import Modal from "./Modal";
import type { MemoryEntry } from "../simulacron/useSimulacron";
import type { Journey } from "../simulacron/useJourney";
import { LORE, WORLD } from "../simulacron/world";
import { PLATES } from "../art";
import { proseify } from "../lib/prose";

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
  platesFound,
  loreFound,
  memories,
  onReset,
  onClose,
}: {
  journey: Journey;
  platesFound: number;
  loreFound: number;
  memories: MemoryEntry[];
  onReset: () => void;
  onClose: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const totalRelics = WORLD.reduce((n, l) => n + l.relics.length, 0);

  return (
    <Modal eyebrow="what has been seen" title="The Journal" onClose={onClose} maxWidth="max-w-4xl">
      <div className="p-4 sm:p-7">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <Stat n={journey.visited.length} of={WORLD.length} label="places walked" />
          <Stat n={platesFound} of={PLATES.length} label="plates" />
          <Stat n={loreFound} of={LORE.length} label="fragments" />
          <Stat n={journey.relics.length} of={totalRelics} label="things examined" />
          <Stat n={journey.heard.length} of={WORLD.length} label="voices heard" />
          <Stat n={journey.dreams} label="dreams" />
        </div>

        <h3 className="mt-9 font-mono text-[10px] uppercase tracking-[0.3em] text-white/40">this sitting, most recent first</h3>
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
              <span className="font-prose text-[1.05rem] italic text-white/55">Forget every plate and fragment?</span>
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
