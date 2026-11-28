import { useMemo, useState } from "react";
import Modal from "./Modal";
import { BOOKS, LORE, WORLD, type LoreEntry, type LoreKind } from "../simulacron/world";
import { BOOK_META, type BookId } from "../art";
import { CHAPTERS } from "../simulacron/chapters";
import { cn } from "../lib/cn";

const KIND_LABEL: Record<LoreKind, string> = {
  place: "places",
  person: "people",
  faction: "factions",
  artifact: "artifacts",
  event: "events",
  concept: "ideas",
  creature: "creatures",
};

function hintFor(entry: LoreEntry, visited: Set<string>) {
  const loc = WORLD.find((l) => l.loreIds.includes(entry.id));
  if (!loc) {
    const ch = CHAPTERS.find((c) => c.lore?.includes(entry.id));
    return ch ? `Written when you finish Chapter ${ch.numeral}, ${ch.title}.` : "Somewhere in the world.";
  }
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
  const [kind, setKind] = useState<LoreKind | "all">("all");
  const [query, setQuery] = useState("");
  const [showLocked, setShowLocked] = useState(false);

  const book = BOOKS.find((b) => b.id === tab);
  const meta = BOOK_META[tab];
  const ofBook = useMemo(() => LORE.filter((l) => l.book === tab), [tab]);
  const kinds = useMemo(() => Array.from(new Set(ofBook.map((l) => l.kind))), [ofBook]);
  const q = query.trim().toLowerCase();

  const matches = (e: LoreEntry) =>
    (kind === "all" || e.kind === kind) &&
    (!q || `${e.title} ${e.text} ${e.tags.join(" ")}`.toLowerCase().includes(q));

  const openEntries = ofBook.filter((e) => unlocked.has(e.id) && matches(e));
  const lockedEntries = ofBook.filter((e) => !unlocked.has(e.id) && (kind === "all" || e.kind === kind));
  const foundInBook = ofBook.filter((e) => unlocked.has(e.id)).length;

  const countFor = (b: BookId) => {
    const all = LORE.filter((l) => l.book === b);
    return `${all.filter((l) => unlocked.has(l.id)).length}/${all.length}`;
  };

  return (
    <Modal
      eyebrow="fragments of both books"
      title="The Codex"
      onClose={onClose}
      maxWidth="max-w-5xl"
      aside={
        <span className="hidden font-mono text-[11px] tracking-[0.2em] text-white/45 sm:inline">
          {unlocked.size} / {LORE.length}
        </span>
      }
    >
      <div className="p-4 sm:p-7">
        <div className="flex flex-wrap gap-2">
          {([1, 2, 0] as BookId[]).map((b) => (
            <button
              key={b}
              onClick={() => {
                setTab(b);
                setKind("all");
              }}
              className={cn(
                "rounded-full border px-4 py-1.5 font-mono text-[10.5px] uppercase tracking-[0.16em] transition",
                tab === b ? "bg-white/10" : "border-white/10 text-white/50 hover:text-white/85"
              )}
              style={tab === b ? { borderColor: BOOK_META[b].color, color: BOOK_META[b].color } : undefined}
            >
              {BOOK_META[b].short} <span className="opacity-60">· {countFor(b)}</span>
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

        {/* filters */}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search the fragments…"
            className="w-56 rounded-full border border-white/15 bg-black/30 px-4 py-1.5 font-prose text-[1rem] text-bone placeholder:text-white/30 focus:border-white/40 focus:outline-none"
          />
          <button
            onClick={() => setKind("all")}
            className={cn(
              "rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition",
              kind === "all" ? "border-white/40 bg-white/10 text-white" : "border-white/10 text-white/45 hover:text-white/80"
            )}
          >
            all
          </button>
          {kinds.map((k) => (
            <button
              key={k}
              onClick={() => setKind(k)}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition",
                kind === k ? "border-white/40 bg-white/10 text-white" : "border-white/10 text-white/45 hover:text-white/80"
              )}
            >
              {KIND_LABEL[k]}
            </button>
          ))}
          <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
            {foundInBook} of {ofBook.length} written
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {openEntries.map((e) => (
            <article key={e.id} className="animate-fade rounded-xl border border-white/12 bg-white/[0.03] p-5">
              <div className="flex items-center justify-between gap-3">
                <h4 className="font-display text-[1.02rem] leading-snug tracking-[0.04em] text-bone">{e.title}</h4>
                <span
                  className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em]"
                  style={{ color: meta.color, borderColor: `${meta.color}44` }}
                >
                  {e.kind}
                </span>
              </div>
              <p className="mt-3 font-prose text-[1.08rem] leading-relaxed text-bone/80">{e.text}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {e.tags.map((t) => (
                  <button
                    key={t}
                    onClick={() => setQuery(t)}
                    className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[9.5px] tracking-wider text-white/45 transition hover:bg-white/10 hover:text-white/80"
                  >
                    {t}
                  </button>
                ))}
              </div>
            </article>
          ))}
          {openEntries.length === 0 && (
            <p className="col-span-full py-6 text-center font-prose text-[1.15rem] italic text-white/40">
              {foundInBook === 0 ? "Nothing written here yet. Walk somewhere." : "No fragment matches."}
            </p>
          )}
        </div>

        {lockedEntries.length > 0 && !q && (
          <div className="mt-6">
            <button
              onClick={() => setShowLocked((v) => !v)}
              className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40 transition hover:text-white/80"
            >
              {showLocked ? "hide" : "show"} {lockedEntries.length} unwritten fragment{lockedEntries.length > 1 ? "s" : ""}
            </button>
            {showLocked && (
              <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {lockedEntries.map((e) => (
                  <article
                    key={e.id}
                    className="flex min-h-[6.5rem] flex-col justify-center rounded-xl border border-dashed border-white/12 p-4 text-center"
                  >
                    <div className="font-display text-xs tracking-[0.3em] text-white/25">UNWRITTEN</div>
                    <p className="mt-1.5 font-prose text-[1rem] italic text-white/40">{hintFor(e, visited)}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
