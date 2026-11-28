import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Relic, WorldLocation } from "../simulacron/world";
import { PLATE_BY_ID, STAGE, type StageConfig } from "../art";
import { placeExits, type Edge } from "../lib/exits";
import Particles from "./Particles";
import { cn } from "../lib/cn";

interface Props {
  loc: WorldLocation;
  foundRelics: Set<string>;
  heard: boolean;
  revealed: boolean;
  busy: boolean;
  neighbors: WorldLocation[];
  visited: Set<string>;
  onRelic: (r: Relic) => void;
  onHear: () => void;
  onGo: (id: string) => void;
  topbar: ReactNode;
  footer: ReactNode;
}

const LABEL_SIDE: Record<Edge, string> = {
  left: "left-full ml-3 top-1/2 -translate-y-1/2",
  right: "right-full mr-3 top-1/2 -translate-y-1/2",
  top: "top-full mt-2 left-1/2 -translate-x-1/2",
  bottom: "bottom-full mb-2 left-1/2 -translate-x-1/2",
};

interface Geo {
  left: number;
  top: number;
  w: number;
  h: number;
}

/** Centre of the box that holds every hotspot of a place (0..1). */
function focusOf(cfg: StageConfig) {
  const pts = [...Object.values(cfg.relics), cfg.npc];
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  return {
    x: (Math.min(...xs) + Math.max(...xs)) / 200,
    y: (Math.min(...ys) + Math.max(...ys)) / 200,
  };
}

/** Emulates object-fit: cover, but centred on the hotspots instead of the middle. */
function geometry(cw: number, ch: number, aspect: number, f: { x: number; y: number }): Geo {
  const h = Math.max(ch, cw / aspect);
  const w = h * aspect;
  const left = Math.min(0, Math.max(cw - w, cw / 2 - f.x * w));
  const top = Math.min(0, Math.max(ch - h, ch / 2 - f.y * h));
  return { left, top, w, h };
}

export default function Stage({
  loc,
  foundRelics,
  heard,
  revealed,
  busy,
  neighbors,
  visited,
  onRelic,
  onHear,
  onGo,
  topbar,
  footer,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const parallaxRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const cfg = STAGE[loc.id];

  // ── size of the viewport onto the painting ──
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // ── crossfading layers of paintings ──
  const keyRef = useRef(0);
  const [layers, setLayers] = useState<{ key: number; id: string }[]>([{ key: 0, id: loc.id }]);
  useEffect(() => {
    setLayers((prev) => {
      if (prev[prev.length - 1].id === loc.id) return prev;
      keyRef.current += 1;
      return [...prev.slice(-1), { key: keyRef.current, id: loc.id }];
    });
    const t = window.setTimeout(() => setLayers((p) => p.slice(-1)), 2300);
    return () => window.clearTimeout(t);
  }, [loc.id]);

  // ── pointer parallax ──
  const onMove = (e: React.PointerEvent) => {
    const el = parallaxRef.current;
    const root = rootRef.current;
    if (!el || !root || e.pointerType === "touch") return;
    const r = root.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
    el.style.transform = `translate3d(${(-nx * 11).toFixed(1)}px, ${(-ny * 7).toFixed(1)}px, 0) scale(1.05)`;
  };

  const topGeo = size.w ? geometry(size.w, size.h, PLATE_BY_ID[cfg.plate].aspect, focusOf(cfg)) : null;

  // paths: every neighbouring place is an exit marker on the edge of the picture
  const exits = useMemo(
    () =>
      placeExits(loc, neighbors, size.w, size.h).flatMap((spot) => {
        const n = neighbors.find((x) => x.id === spot.id);
        return n ? [{ n, spot }] : [];
      }),
    [loc, neighbors, size.w, size.h]
  );
  const compact = size.h < 400 || size.w < 560;

  const hotspots = [
    ...loc.relics
      .filter((r) => !r.secret || revealed || foundRelics.has(r.id))
      .map((r) => ({
      key: r.id,
      secret: !!r.secret,
      kind: "relic" as const,
      label: r.label,
      sub: r.action,
      at: cfg.relics[r.id],
      done: foundRelics.has(r.id),
      act: () => onRelic(r),
    })),
    {
      key: "npc",
      secret: false,
      kind: "npc" as const,
      label: loc.npc.name,
      sub: "listen",
      at: cfg.npc,
      done: heard,
      act: onHear,
    },
  ].filter((h) => h.at);

  return (
    <div
      ref={rootRef}
      onPointerMove={onMove}
      className="relative h-full w-full select-none overflow-hidden bg-black"
    >
      {/* paintings + hotspots share one transformed world so they never drift apart */}
      <div
        ref={parallaxRef}
        className="absolute inset-0 transition-transform duration-700 ease-out"
        style={{ transform: "scale(1.05)" }}
      >
        <div className="kenburns absolute inset-0">
          {size.w > 0 &&
            layers.map((l, i) => {
              const c = STAGE[l.id];
              const plate = PLATE_BY_ID[c.plate];
              const g = geometry(size.w, size.h, plate.aspect, focusOf(c));
              return (
                <div
                  key={l.key}
                  className={cn("absolute", i === layers.length - 1 && "animate-art-in")}
                  style={{ left: g.left, top: g.top, width: g.w, height: g.h }}
                >
                  <img
                    src={plate.src}
                    alt={plate.title}
                    draggable={false}
                    className="h-full w-full object-cover"
                  />
                </div>
              );
            })}

          {topGeo && (
            <div
              key={`hs-${loc.id}`}
              className="animate-fade absolute"
              style={{ left: topGeo.left, top: topGeo.top, width: topGeo.w, height: topGeo.h }}
            >
              {hotspots.map((h) => {
                const cx = topGeo.left + (h.at.x / 100) * topGeo.w;
                const cy = topGeo.top + (h.at.y / 100) * topGeo.h;
                const align = cx < 150 ? "left" : cx > size.w - 150 ? "right" : "center";
                const below = cy < 120;
                const visible = cx > 12 && cx < size.w - 12 && cy > 12 && cy < size.h - 12;
                return (
                  <button
                    key={h.key}
                    onClick={h.act}
                    disabled={busy}
                    aria-label={`${h.kind === "npc" ? "Listen to" : "Examine"} ${h.label}`}
                    className={cn(
                      "group absolute -translate-x-1/2 -translate-y-1/2 outline-none disabled:cursor-wait",
                      !visible && "pointer-events-none opacity-0"
                    )}
                    style={{ left: `${h.at.x}%`, top: `${h.at.y}%` }}
                  >
                    <span className="relative flex h-9 w-9 items-center justify-center">
                      {!h.done && (
                        <span
                          className={cn(
                            "hotspot-pulse absolute inset-0 rounded-full border",
                            h.kind === "npc" ? "border-amber-200/80" : h.secret ? "border-gold/90" : "border-white/80"
                          )}
                        />
                      )}
                      <span
                        className={cn(
                          "relative flex h-[22px] w-[22px] items-center justify-center rounded-full border-[1.5px] backdrop-blur-[2px] transition duration-300 group-hover:scale-125 group-focus-visible:scale-125",
                          h.kind === "npc"
                            ? "border-amber-200/90 bg-amber-300/20 shadow-[0_0_18px_rgba(252,211,77,0.55)]"
                            : h.secret
                            ? "border-gold bg-gold/20 shadow-[0_0_20px_rgba(226,185,95,0.8)]"
                            : "border-white/85 bg-white/10 shadow-[0_0_16px_rgba(255,255,255,0.45)]",
                          h.done && "opacity-60"
                        )}
                      >
                        {h.kind === "npc" ? (
                          <svg viewBox="0 0 24 24" className="h-3 w-3 text-amber-100" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                            <path d="M7 8c2 2.5 2 5.5 0 8" />
                            <path d="M12 5c3.5 4 3.5 10 0 14" />
                            <path d="M17 3c5 5.5 5 12.5 0 18" />
                          </svg>
                        ) : (
                          h.secret ? (
                          <svg viewBox="0 0 24 24" className="h-3 w-3 text-gold" fill="currentColor">
                            <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2Z" />
                          </svg>
                        ) : (
                          <span className="h-1.5 w-1.5 rounded-full bg-white" />
                        )
                        )}
                      </span>
                    </span>
                    <span
                      className={cn(
                        "pointer-events-none absolute z-20 w-max max-w-[15rem] rounded-lg border border-white/15 bg-black/80 px-3 py-2 text-left opacity-0 shadow-xl backdrop-blur-md transition duration-200 group-hover:opacity-100 group-focus-visible:opacity-100",
                        below ? "top-full mt-1" : "bottom-full mb-1",
                        align === "left" && "left-0",
                        align === "right" && "right-0",
                        align === "center" && "left-1/2 -translate-x-1/2"
                      )}
                    >
                      <span className="block font-prose text-[15px] italic leading-tight text-bone">
                        {h.label}
                        {h.done && <span className="ml-1.5 text-gold">·</span>}
                      </span>
                      <span className="mt-0.5 block font-mono text-[9.5px] uppercase leading-snug tracking-[0.14em] text-white/50">
                        {h.kind === "npc" ? "listen" : h.sub}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* time-tide breathing for the anti-entropic places */}
      {cfg.tide && (
        <div
          className="tide-pulse pointer-events-none absolute inset-0 mix-blend-screen"
          style={{
            background: `radial-gradient(70% 55% at 50% 60%, ${loc.accent}, transparent 70%)`,
          }}
        />
      )}

      <Particles key={loc.id} fx={cfg.fx} />

      {/* colour grade + readability */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to bottom, rgba(4,6,9,0.62) 0%, rgba(4,6,9,0) 20%, rgba(4,6,9,0) 58%, rgba(4,6,9,0.9) 100%)",
        }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: "inset 0 0 180px 30px rgba(0,0,0,0.6)" }}
      />
      <div className="grain pointer-events-none absolute inset-0" />

      {/* paths: the ways out are part of the painting, like every other mark on it */}
      <div key={`exits-${loc.id}`} className="animate-fade absolute inset-0 z-20 pointer-events-none">
        {exits.map(({ n, spot }) => {
          const seen = visited.has(n.id);
          const thumb = PLATE_BY_ID[STAGE[n.id].plate];
          const dx = Math.cos(spot.angle);
          const dy = Math.sin(spot.angle);
          return (
            <button
              key={n.id}
              onClick={() => onGo(n.id)}
              aria-label={`Walk to ${n.name}`}
              title={seen ? n.name : `${n.name} — not yet seen`}
              className="group pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 outline-none"
              style={{ left: spot.x, top: spot.y }}
            >
              <span className={cn("relative flex items-center justify-center", compact ? "h-10 w-10" : "h-12 w-12")}>
                {!seen && <span className="hotspot-pulse absolute inset-0 rounded-full border border-gold/70" />}
                <span
                  className={cn(
                    "relative overflow-hidden rounded-full border-2 border-white/75 bg-black shadow-[0_0_22px_rgba(255,255,255,0.3)] transition duration-300 group-hover:scale-110 group-hover:border-gold group-focus-visible:scale-110 group-focus-visible:border-gold",
                    compact ? "h-9 w-9" : "h-11 w-11"
                  )}
                >
                  <img
                    src={thumb.src}
                    alt=""
                    draggable={false}
                    className={cn(
                      "h-full w-full object-cover transition duration-500",
                      seen ? "" : "scale-125 blur-[2px] brightness-[0.5] grayscale"
                    )}
                  />
                </span>
                {/* the arrow points the way the place lies */}
                <span
                  className="absolute left-1/2 top-1/2 flex h-5 w-5 items-center justify-center rounded-full border border-white/60 bg-black/80 text-white transition group-hover:border-gold group-hover:text-gold"
                  style={{
                    transform: `translate(-50%, -50%) translate(${(dx * (compact ? 25 : 30)).toFixed(1)}px, ${(
                      dy * (compact ? 25 : 30)
                    ).toFixed(1)}px)`,
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    className="h-3 w-3"
                    style={{ transform: `rotate(${spot.angle}rad)` }}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
                <span
                  className={cn(
                    "pointer-events-none absolute w-max max-w-[11rem] rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-center font-prose italic leading-tight text-bone/90 shadow-lg backdrop-blur-sm transition group-hover:border-white/40 group-hover:text-white",
                    compact ? "text-[13px]" : "text-[15px]",
                    LABEL_SIDE[spot.edge]
                  )}
                >
                  {n.short}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="absolute inset-x-0 top-0 z-30">{topbar}</div>
      <div className="absolute inset-x-0 bottom-0 z-30">{footer}</div>
    </div>
  );
}
