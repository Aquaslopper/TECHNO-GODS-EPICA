import { useMemo, useState } from "react";
import Modal from "./Modal";
import ItemGlyph from "./ItemGlyph";
import { ITEMS, SETS } from "../simulacron/items";
import { WORLD, type WorldLocation } from "../simulacron/world";
import { BOOK_META, type BookId } from "../art";
import { cn } from "../lib/cn";

type Filter = "all" | "found" | BookId;

export default function Satchel({
  found,
  visited,
  onClose,
}: {
  found: Set<string>;
  visited: Set<string>;
  onClose: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");

  const placeOf = useMemo(() => {
    const m: Record<string, WorldLocation> = {};
    for (const loc of WORLD) {
      for (const r of loc.relics) m[r.id] = loc;
      m[`npc:${loc.id}`] = loc;
    }
    return m;
  }, []);

  const list = [...ITEMS]
    .sort((a, b) => Number(found.has(b.id)) - Number(found.has(a.id)))
    .filter((i) => {
    const place = placeOf[i.source];
    if (filter === "all") return true;
    if (filter === "found") return found.has(i.id);
    return place?.book === filter;
  });

  const tabs: { id: Filter; label: string; color?: string }[] = [
    { id: "all", label: "Everything" },
    { id: "found", label: "Found" },
    { id: 1, label: "Many-Colored Land", color: BOOK_META[1].color },
    { id: 2, label: "Hyperion", color: BOOK_META[2].color },
    { id: 0, label: "Convergence", color: BOOK_META[0].color },
  ];

  return (
    <Modal
      eyebrow="what has been found"
      title="The Satchel"
      onClose={onClose}
      maxWidth="max-w-6xl"
      aside={
        <span className="hidden font-mono text-[11px] tracking-[0.2em] text-white/45 sm:inline">
          {found.size} / {ITEMS.length}
        </span>
      }
    >
      <div className="p-4 sm:p-7">
        <p className="max-w-2xl font-prose text-[1.15rem] italic leading-relaxed text-white/55">
          Every relic gives up one thing, the first time it is examined. Some things only show themselves when
          you are still. Four sets are waiting to be completed.
        </p>

        {/* sets */}
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {SETS.map((st) => {
            const mine = ITEMS.filter((i) => i.set === st.id);
            const have = mine.filter((i) => found.has(i.id)).length;
            const done = have === mine.length;
            const meta = BOOK_META[st.book];
            return (
              <section
                key={st.id}
                className="rounded-2xl border p-5"
                style={{
                  borderColor: done ? `${meta.color}88` : "rgba(255,255,255,0.1)",
                  background: done ? `linear-gradient(135deg, ${meta.soft}, transparent 75%)` : "rgba(255,255,255,0.02)",
                }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-[1.02rem] tracking-[0.06em] text-bone">{st.title}</h3>
                    <p className="mt-0.5 font-prose text-[1rem] italic text-white/45">{st.subtitle}</p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] tracking-[0.16em]" style={{ color: meta.color }}>
                    {have}/{st.total}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {mine.map((i) => {
                    const got = found.has(i.id);
                    return (
                      <span
                        key={i.id}
                        title={got ? i.name : "not yet found"}
                        className={cn(
                          "flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-prose text-[0.95rem]",
                          got ? "text-bone" : "border-dashed border-white/12 text-white/30"
                        )}
                        style={got ? { borderColor: `${meta.color}66`, background: meta.soft } : undefined}
                      >
                        {got ? <ItemGlyph kind={i.kind} className="h-3.5 w-3.5" color={meta.color} /> : <span>?</span>}
                        {i.slot ?? i.name}
                      </span>
                    );
                  })}
                </div>
                {done && <p className="mt-4 font-prose text-[1.05rem] italic leading-relaxed text-bone/75">{st.reward}</p>}
              </section>
            );
          })}
        </div>

        {/* everything */}
        <div className="mt-9 flex flex-wrap gap-2">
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

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((i) => {
            const got = found.has(i.id);
            const place = placeOf[i.source];
            const meta = BOOK_META[place?.book ?? 0];
            return got ? (
              <article key={i.id} className="animate-fade rounded-xl border border-white/12 bg-white/[0.03] p-4">
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border"
                    style={{ borderColor: `${meta.color}55`, background: meta.soft }}
                  >
                    <ItemGlyph kind={i.kind} className="h-6 w-6" color={meta.color} />
                  </span>
                  <div className="min-w-0">
                    <h4 className="font-display text-[0.95rem] leading-snug tracking-[0.04em] text-bone">{i.name}</h4>
                    <div className="mt-0.5 font-mono text-[9.5px] uppercase tracking-[0.18em] text-white/40">
                      {place?.short}
                      {i.slot && <span style={{ color: meta.color }}> · {i.slot}</span>}
                    </div>
                  </div>
                </div>
                <p className="mt-3 font-prose text-[1.05rem] leading-snug text-bone/75">{i.blurb}</p>
              </article>
            ) : (
              <article
                key={i.id}
                className="flex min-h-[6.5rem] items-center gap-3 rounded-xl border border-dashed border-white/10 p-4"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-dashed border-white/15 font-display text-lg text-white/25">
                  ?
                </span>
                <p className="font-prose text-[1rem] italic text-white/35">
                  {place && visited.has(place.id) ? `Still somewhere in ${place.short}.` : "In a place not yet seen."}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
