import { useEffect, useMemo, useState } from "react";
import Modal from "./Modal";
import { ALL_NOTES, relicNote, sceneNote, voiceNote, type Note, type NoteKind } from "../simulacron/notes";
import { ITEMS } from "../simulacron/items";
import { WORLD } from "../simulacron/world";
import type { SimulacronState } from "../simulacron/useSimulacron";
import { cn } from "../lib/cn";

const KIND_LABEL: Record<NoteKind, string> = {
  scene: "the scene",
  voice: "a voice",
  relic: "an object",
  person: "a person",
  faction: "a faction",
  place: "a place",
  thing: "an object",
  creature: "a creature",
  term: "an idea",
  event: "an event",
};

const BOOK_LABEL: Record<0 | 1 | 2, string> = {
  0: "both books",
  1: "book i · the many-colored land",
  2: "book ii · hyperion",
};

const BOOK_SHORT: Record<0 | 1 | 2, string> = { 0: "both", 1: "i", 2: "ii" };

const BOOK_COLOR: Record<0 | 1 | 2, string> = {
  0: "#74d6bd",
  1: "#e2b95f",
  2: "#b4c0e0",
};

/** The note that belongs to whatever is in front of the reader right now. */
function noteForMoment(s: SimulacronState): Note | undefined {
  const loc = s.current;
  if (s.heuristic === "do" || s.heuristic === "want") {
    const relic = loc.relics.find((r) => r.label === s.lastRelic);
    const found = relic ? relicNote(loc.id, relic.id) : undefined;
    if (found) return found;
  }
  if (s.heuristic === "hear") {
    return voiceNote(loc.id) ?? sceneNote(loc.id);
  }
  return sceneNote(loc.id);
}

const placeShort = (id?: string) => (id ? WORLD.find((w) => w.id === id)?.short : undefined);

/** The satchel item that came out of this relic or voice, if there is one. */
function itemFor(note: Note) {
  if (note.relic) return ITEMS.find((i) => i.source === note.relic);
  if (note.kind === "voice" && note.at) return ITEMS.find((i) => i.source === `npc:${note.at}`);
  return undefined;
}

/** Everything a note can be found by, including the names the world uses. */
function searchText(note: Note): string {
  const parts: string[] = [note.title, note.text, ...(note.tags ?? [])];
  const loc = note.at ? WORLD.find((w) => w.id === note.at) : undefined;
  if (loc) {
    parts.push(loc.name, loc.short, loc.subtitle, loc.climate);
    if (note.kind === "scene" || note.kind === "voice") {
      parts.push(loc.npc.name, loc.npc.relation);
    }
    if (note.relic) {
      const relic = loc.relics.find((r) => r.id === note.relic);
      if (relic) parts.push(relic.label, relic.action);
    }
  }
  const item = itemFor(note);
  if (item) parts.push(item.name, item.blurb);
  return parts.join(" ").toLowerCase();
}

/**
 * The little jade box beside the dream: an annotator's note on the scene, the
 * object being examined or the voice being heard. It never enters the prose.
 */
export function FieldNotes({ s, onOpen }: { s: SimulacronState; onOpen: () => void }) {
  const note = noteForMoment(s);
  const [open, setOpen] = useState(false);
  const noteId = note?.id;

  // a new annotation starts closed: nothing gives itself away until asked
  useEffect(() => {
    setOpen(false);
  }, [noteId]);

  if (!note) return null;

  return (
    <section
      onClick={(e) => e.stopPropagation()}
      className="mt-6 overflow-hidden rounded-xl border border-jade/25 bg-jade/5"
    >
      <div className="flex items-center gap-2 px-3.5 py-2">
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="field-note-body"
          title={open ? "Hide this note" : "Reveal this note"}
          className="group flex min-w-0 flex-1 items-center gap-2 py-0.5 text-left"
        >
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-jade/80" />
          <span className="truncate font-mono text-[9px] uppercase tracking-[0.24em] text-jade/85">
            field notes · {KIND_LABEL[note.kind]}
          </span>
          <span className="hidden shrink-0 font-mono text-[9px] uppercase tracking-[0.18em] text-white/30 sm:inline">
            {BOOK_LABEL[note.book]}
          </span>
          <span className="ml-auto shrink-0 font-mono text-[9px] uppercase tracking-[0.2em] text-jade/60 transition group-hover:text-jade">
            {open ? "hide ›" : "reveal ›"}
          </span>
        </button>
        <span className="h-3 w-px shrink-0 bg-jade/20" />
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpen();
          }}
          title="Open the index of people, places and things (N)"
          className="shrink-0 font-mono text-[9px] uppercase tracking-[0.2em] text-jade/70 transition hover:text-jade"
        >
          index ›
        </button>
      </div>
      {open && (
        <div id="field-note-body" className="animate-fade px-3.5 pb-3">
          <h3 className="font-display text-[0.82rem] tracking-[0.06em] text-bone/90">{note.title}</h3>
          <p className="mt-1 font-prose text-[1rem] leading-relaxed text-bone/65">{note.text}</p>
        </div>
      )}
    </section>
  );
}

type Filter = "all" | "people" | "places" | "objects" | "creatures" | "ideas" | "events" | "factions" | "scenes" | "voices";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "all" },
  { id: "people", label: "people" },
  { id: "places", label: "places" },
  { id: "objects", label: "objects" },
  { id: "creatures", label: "creatures" },
  { id: "ideas", label: "ideas" },
  { id: "events", label: "events" },
  { id: "factions", label: "factions" },
  { id: "scenes", label: "scenes" },
  { id: "voices", label: "voices" },
];

function matchesFilter(note: Note, filter: Filter): boolean {
  switch (filter) {
    case "all":
      return true;
    case "people":
      return note.kind === "person";
    case "places":
      return note.kind === "place";
    case "objects":
      return note.kind === "thing" || note.kind === "relic";
    case "creatures":
      return note.kind === "creature";
    case "ideas":
      return note.kind === "term";
    case "events":
      return note.kind === "event";
    case "factions":
      return note.kind === "faction";
    case "scenes":
      return note.kind === "scene";
    case "voices":
      return note.kind === "voice";
  }
}

/** The full wiki: every scene, voice, object, person, faction, place and idea. */
export default function NotesIndex({ onClose }: { onClose: () => void }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [book, setBook] = useState<0 | 1 | 2 | "all">("all");
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const notes = useMemo(
    () =>
      ALL_NOTES.filter(
        (x) =>
          matchesFilter(x, filter) &&
          (book === "all" || x.book === book) &&
          (!q || searchText(x).includes(q))
      ),
    [filter, book, q]
  );

  return (
    <Modal
      eyebrow="the annotator's layer"
      title="Field Notes & Index"
      onClose={onClose}
      maxWidth="max-w-5xl"
      aside={
        <span className="hidden font-mono text-[11px] tracking-[0.2em] text-white/45 sm:inline">
          {notes.length} / {ALL_NOTES.length}
        </span>
      }
    >
      <div className="p-4 sm:p-7">
        <div className="rounded-2xl border border-jade/25 bg-jade/5 p-4 sm:p-5">
          <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-jade/85">what this is</div>
          <p className="mt-2 max-w-3xl font-prose text-[1.08rem] leading-relaxed text-bone/75">
            Commentary, not narration. These notes explain what a painting shows, who a voice belongs to, and which
            book a person, place or object comes from. Nothing here is generated by the network, and nothing here has
            to be unlocked.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="search people, places, things…"
            className="w-64 rounded-full border border-white/15 bg-black/30 px-4 py-1.5 font-prose text-[1rem] text-bone placeholder:text-white/30 focus:border-jade/50 focus:outline-none"
          />
          <span className="mx-1 h-4 w-px bg-white/10" />
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] transition",
                filter === f.id
                  ? "border-jade/50 bg-jade/10 text-jade"
                  : "border-white/10 text-white/45 hover:text-white/80"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {(["all", 0, 1, 2] as const).map((b) => (
            <button
              key={String(b)}
              onClick={() => setBook(b)}
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.16em] transition",
                book === b
                  ? "border-white/40 bg-white/10 text-white/90"
                  : "border-white/10 text-white/40 hover:text-white/75"
              )}
              style={book === b && b !== "all" ? { borderColor: `${BOOK_COLOR[b]}66`, color: BOOK_COLOR[b] } : undefined}
            >
              {b === "all" ? "both histories" : BOOK_LABEL[b]}
            </button>
          ))}
          <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
            {notes.length} note{notes.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {notes.map((note) => (
            <article key={note.id} className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
              <div className="flex items-start justify-between gap-3">
                <h4 className="font-display text-[0.98rem] leading-snug tracking-[0.04em] text-bone">{note.title}</h4>
                <span
                  className="shrink-0 rounded-full border px-2 py-0.5 font-mono text-[8.5px] uppercase tracking-[0.16em]"
                  style={{ color: BOOK_COLOR[note.book], borderColor: `${BOOK_COLOR[note.book]}44` }}
                  title={BOOK_LABEL[note.book]}
                >
                  {BOOK_SHORT[note.book]}
                </span>
              </div>
              <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">
                {KIND_LABEL[note.kind]}
                {note.at ? ` · ${placeShort(note.at) ?? note.at}` : ""}
              </div>
              <p className="mt-2 font-prose text-[1.03rem] leading-relaxed text-bone/70">{note.text}</p>
              {(() => {
                const item = itemFor(note);
                return item ? (
                  <div className="mt-2.5 rounded-lg border border-white/10 bg-black/20 px-3 py-2">
                    <div className="font-mono text-[8.5px] uppercase tracking-[0.2em] text-white/35">
                      in the satchel
                    </div>
                    <div className="mt-0.5 font-prose text-[0.98rem] leading-snug text-bone/60">
                      <span className="text-bone/85">{item.name}</span> — {item.blurb}
                    </div>
                  </div>
                ) : null;
              })()}
              {note.tags?.length ? (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {note.tags.map((t) => (
                    <button
                      key={t}
                      onClick={() => setQuery(t)}
                      className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[9px] tracking-wider text-white/40 transition hover:bg-white/10 hover:text-white/75"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              ) : null}
            </article>
          ))}
          {notes.length === 0 && (
            <p className="col-span-full py-8 text-center font-prose text-[1.12rem] italic text-white/40">
              Nothing in the index answers to that.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}
