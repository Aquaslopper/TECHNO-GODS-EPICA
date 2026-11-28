import { useState } from "react";
import Modal from "./Modal";
import { WORLD, byId } from "../simulacron/world";
import { BOOK_META, PLATE_BY_ID, STAGE } from "../art";
import { cn } from "../lib/cn";

const sx = (x: number) => 16 + x * 118;
const sy = (y: number) => 14 + y * 72;
const R = 7.2;

/** The map only shows what you have walked, and the paths leading off from it. */
export default function Atlas({
  currentId,
  visited,
  onTravel,
  onClose,
}: {
  currentId: string;
  visited: Set<string>;
  onTravel: (id: string) => void;
  onClose: () => void;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const cur = byId[currentId];

  const visible = new Set<string>();
  for (const l of WORLD) {
    if (l.id === currentId || visited.has(l.id)) {
      visible.add(l.id);
      l.neighbors.forEach((n) => visible.add(n));
    }
  }
  const reachable = (id: string) => id !== currentId && (cur.neighbors.includes(id) || visited.has(id));

  const edges: [string, string][] = [];
  const seen = new Set<string>();
  for (const l of WORLD) {
    if (!visible.has(l.id)) continue;
    for (const n of l.neighbors) {
      if (!visible.has(n)) continue;
      const k = [l.id, n].sort().join("|");
      if (seen.has(k)) continue;
      seen.add(k);
      edges.push([l.id, n]);
    }
  }

  const focusId = hover ?? currentId;
  const focus = byId[focusId];
  const focusSeen = visited.has(focus.id) || focus.id === currentId;
  const book = BOOK_META[focus.book];
  const plate = PLATE_BY_ID[STAGE[focus.id].plate];

  return (
    <Modal eyebrow="the rift-map" title="Atlas" onClose={onClose}>
      <div className="flex min-h-full flex-col lg:flex-row">
        <div className="relative flex flex-1 items-center justify-center p-3 sm:p-6">
          <div
            className="relative mx-auto aspect-[3/2] w-full max-w-4xl overflow-hidden rounded-xl border border-white/10"
            style={{
              background:
                "radial-gradient(70% 70% at 50% 45%, rgba(116,214,189,0.06), transparent 70%), radial-gradient(60% 60% at 20% 80%, rgba(226,185,95,0.06), transparent 70%), #05080c",
            }}
          >
            <svg viewBox="0 0 150 100" className="h-full w-full">
              {/* decorative contours: the petrified seabed */}
              {[16, 28, 40, 54].map((r, i) => (
                <ellipse
                  key={r}
                  cx={78}
                  cy={52}
                  rx={r * 1.9}
                  ry={r * 1.1}
                  fill="none"
                  stroke="#9fb4c9"
                  strokeOpacity={0.05 + i * 0.008}
                  strokeWidth={0.25}
                  strokeDasharray="0.8 1.6"
                />
              ))}

              {edges.map(([a, b]) => {
                const A = byId[a];
                const B = byId[b];
                const both = visited.has(a) && visited.has(b);
                return (
                  <line
                    key={a + b}
                    x1={sx(A.x)}
                    y1={sy(A.y)}
                    x2={sx(B.x)}
                    y2={sy(B.y)}
                    stroke={both ? "#d8c58e" : "#6b7a92"}
                    strokeOpacity={both ? 0.55 : 0.3}
                    strokeWidth={both ? 0.45 : 0.3}
                    strokeDasharray={both ? undefined : "1.2 1.6"}
                  />
                );
              })}

              {WORLD.filter((l) => visible.has(l.id)).map((l) => {
                const isCur = l.id === currentId;
                const isSeen = visited.has(l.id) || isCur;
                const can = reachable(l.id);
                const p = PLATE_BY_ID[STAGE[l.id].plate];
                const bk = BOOK_META[l.book];
                const r = isCur ? R + 0.9 : R;
                const cx = sx(l.x);
                const cy = sy(l.y);
                return (
                  <g
                    key={l.id}
                    role="button"
                    tabIndex={0}
                    aria-label={isSeen ? l.name : "an unseen place"}
                    className={cn("outline-none", can ? "cursor-pointer" : "cursor-default")}
                    onMouseEnter={() => setHover(l.id)}
                    onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover(l.id)}
                    onBlur={() => setHover(null)}
                    onClick={() => can && onTravel(l.id)}
                    onKeyDown={(e) => e.key === "Enter" && can && onTravel(l.id)}
                  >
                    <defs>
                      <clipPath id={`clip-${l.id}`}>
                        <circle cx={cx} cy={cy} r={r} />
                      </clipPath>
                    </defs>
                    {isCur && (
                      <circle cx={cx} cy={cy} r={r + 2.2} fill="none" stroke={bk.color} strokeOpacity={0.5} strokeWidth={0.4}>
                        <animate attributeName="r" values={`${r + 1};${r + 4.5}`} dur="3s" repeatCount="indefinite" />
                        <animate attributeName="stroke-opacity" values="0.6;0" dur="3s" repeatCount="indefinite" />
                      </circle>
                    )}
                    <circle cx={cx} cy={cy} r={r + 0.9} fill="#05080c" stroke={isSeen ? bk.color : "#566176"} strokeWidth={isCur ? 0.9 : 0.55} strokeOpacity={isSeen ? 0.95 : 0.7} />
                    <image
                      href={p.src}
                      x={cx - r * 1.5}
                      y={cy - r}
                      width={r * 3}
                      height={r * 2}
                      preserveAspectRatio="xMidYMid slice"
                      clipPath={`url(#clip-${l.id})`}
                      style={isSeen ? undefined : { filter: "blur(1px) grayscale(1) brightness(0.3)" }}
                    />
                    {!isSeen && (
                      <text x={cx} y={cy + 1.5} textAnchor="middle" fontSize={5} fill="#aab4c6" fillOpacity={0.8} style={{ fontFamily: "Cinzel, serif" }}>
                        ?
                      </text>
                    )}
                    <text
                      x={cx}
                      y={cy + r + 4.2}
                      textAnchor="middle"
                      fontSize={2.9}
                      fill={isCur ? "#f3ecd9" : isSeen ? "#c8cfdc" : "#7d889c"}
                      style={{ fontFamily: "Cormorant Garamond, Georgia, serif", fontStyle: "italic", letterSpacing: "0.02em" }}
                    >
                      {isSeen ? l.short : "unknown"}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="pointer-events-none absolute bottom-2 left-3 font-mono text-[9px] uppercase tracking-[0.25em] text-white/30">
              {visited.size} of {WORLD.length} places walked
            </div>
          </div>
        </div>

        <aside className="w-full border-t border-white/10 p-5 sm:p-6 lg:w-80 lg:border-l lg:border-t-0">
          <div className="overflow-hidden rounded-xl border border-white/10">
            <div className="relative aspect-[3/2] bg-black">
              <img
                src={plate.src}
                alt=""
                className={cn("h-full w-full object-cover transition duration-500", !focusSeen && "scale-110 blur-md brightness-[0.3] grayscale")}
              />
              {!focusSeen && (
                <div className="absolute inset-0 flex items-center justify-center font-display text-3xl text-white/50">?</div>
              )}
            </div>
          </div>
          <div
            className="mt-4 inline-flex items-center gap-2 rounded-full border px-2.5 py-1 font-mono text-[9.5px] uppercase tracking-[0.2em]"
            style={{ color: book.color, borderColor: `${book.color}55`, background: book.soft }}
          >
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: book.color }} />
            {book.short}
          </div>
          <h3 className="mt-3 font-display text-lg leading-snug tracking-[0.05em] text-bone">
            {focusSeen ? focus.name : "An unseen place"}
          </h3>
          <p className="mt-1 font-prose text-[1.05rem] italic text-white/50">
            {focusSeen ? focus.subtitle : "Something waits along this path. Walk there to see it."}
          </p>

          <div className="mt-4">
            {focus.id === currentId ? (
              <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-gold">you are here</div>
            ) : reachable(focus.id) ? (
              <button
                onClick={() => onTravel(focus.id)}
                className="rounded-full border border-gold/50 bg-gold/10 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-gold transition hover:bg-gold/20"
              >
                walk there
              </button>
            ) : (
              <div className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-white/35">out of reach · find the path</div>
            )}
          </div>

          <div className="mt-8 space-y-2 border-t border-white/10 pt-5">
            <div className="font-mono text-[9.5px] uppercase tracking-[0.26em] text-white/35">the two books</div>
            {([1, 2, 0] as const).map((b) => (
              <div key={b} className="flex items-center gap-2.5 font-prose text-[1.02rem] text-white/60">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: BOOK_META[b].color }} />
                {BOOK_META[b].label}
              </div>
            ))}
          </div>
        </aside>
      </div>
    </Modal>
  );
}
