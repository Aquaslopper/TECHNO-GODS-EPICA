import { useState } from "react";
import Modal from "./Modal";
import { BOOKS, LORE, WORLD, type LoreEntry } from "../simulacron/world";
import { BOOK_META, type BookId } from "../art";
import { cn } from "../lib/cn";

const KIND_LABEL: Record<LoreEntry["kind"], string> = {
  place: "place",
  person: "person",
  faction: "people",
  artifact: "artifact",
  event: "event",
};

function hintFor(entry: LoreEntry, visited: Set<string>) {
  const loc = WORLD.find((l) => l.loreIds.includes(entry.id));
  if (!loc) return "Somewhere in the world.";
  return visited.has(loc.id)
    ? `Keep examining things at ${loc.short}.`
    : `It is written somewhere near ${loc.short}.`;
}

export default function Codex({
  unlocked,
  visited,
  onClose,
}: {
  unlocked: Set<string>;
  visited: Set<string>;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<BookId>(1);
  const book = BOOKS.find((b) => b.id === tab);
  const entries = LORE.filter((l) => l.book === tab);
  const meta = BOOK_META[tab];
  const found = unlocked.size;

  return (
    <Modal
      eyebrow="fragments of both books"
      title="The Codex"
      onClose={onClose}
      maxWidth="max-w-5xl"
      aside={
        <span className="hidden font-mono text-[11px] tracking-[0.2em] text-white/45 sm:inline">
          {found} / {LORE.length}
        </span>
      }
    >
      <div className="p-4 sm:p-7">
        <div className="flex flex-wrap gap-2">
          {([1, 2, 0] as BookId[]).map((b) => (
            <button
              key={b}
              onClick={() => setTab(b)}
              className={cn(
                "rounded-full border px-4 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] transition",
                tab === b ? "bg-white/10" : "border-white/10 text-white/50 hover:text-white/85"
              )}
              style={tab === b ? { borderColor: BOOK_META[b].color, color: BOOK_META[b].color } : undefined}
            >
              {BOOK_META[b].short}
            </button>
          ))}
        </div>

        <div
          className="mt-5 rounded-2xl border p-5 sm:p-7"
          style={{ borderColor: `${meta.color}33`, background: `linear-gradient(135deg, ${meta.soft}, transparent 70%)` }}
        >
          {book ? (
            <>
              <div className="font-mono text-[10px] uppercase tracking-[0.3em]" style={{ color: meta.color }}>
                {book.author} · {book.year}
              </div>
              <h3 className="mt-1 font-display text-2xl tracking-[0.08em] text-bone">{book.title}</h3>
              <p className="mt-1 font-prose text-lg italic text-white/45">“{book.epigraph}”</p>
              <p className="mt-4 max-w-3xl font-prose text-[1.12rem] leading-relaxed text-bone/75">{book.blurb}</p>
            </>
          ) : (
            <>
              <div className="font-mono text-[10px] uppercase tracking-[0.3em]" style={{ color: meta.color }}>
                the simulacron’s own coordinates
              </div>
              <h3 className="mt-1 font-display text-2xl tracking-[0.08em] text-bone">Where the books meet</h3>
              <p className="mt-4 max-w-3xl font-prose text-[1.12rem] leading-relaxed text-bone/75">
                The Time Tombs of Hyperion open inside the obsidian cliffs of the Pliocene Rift. The golden torc and
                the Shrike share one valley, and an archaeologist walks the seams between them with a trowel and a
                held breath. Nothing here belongs to only one story.
              </p>
            </>
          )}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {entries.map((e) => {
            const got = unlocked.has(e.id);
            return got ? (
              <article key={e.id} className="animate-fade rounded-xl border border-white/12 bg-white/[0.03] p-5">
                <div className="flex items-center justify-between gap-3">
                  <h4 className="font-display text-[1.02rem] leading-snug tracking-[0.04em] text-bone">{e.title}</h4>
                  <span
                    className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em]"
                    style={{ color: meta.color, borderColor: `${meta.color}44` }}
                  >
                    {KIND_LABEL[e.kind]}
                  </span>
                </div>
                <p className="mt-3 font-prose text-[1.08rem] leading-relaxed text-bone/80">{e.text}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {e.tags.map((t) => (
                    <span key={t} className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[9.5px] tracking-wider text-white/45">
                      {t}
                    </span>
                  ))}
                </div>
              </article>
            ) : (
              <article
                key={e.id}
                className="flex min-h-[8.5rem] flex-col justify-center rounded-xl border border-dashed border-white/12 p-5 text-center"
              >
                <div className="font-display text-sm tracking-[0.3em] text-white/25">UNWRITTEN</div>
                <p className="mt-2 font-prose text-[1.02rem] italic text-white/40">{hintFor(e, visited)}</p>
              </article>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
