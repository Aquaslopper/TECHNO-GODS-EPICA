import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Relic, WorldLocation } from "../simulacron/world";
import { PLATE_BY_ID, STAGE, type PlateId, type StageConfig } from "../art";
import Particles from "./Particles";
import { cn } from "../lib/cn";

interface Props {
  loc: WorldLocation;
  foundRelics: Set<string>;
  heard: boolean;
  revealed: boolean;
  apparition: PlateId | null;
  busy: boolean;
  onRelic: (r: Relic) => void;
  onHear: () => void;
  topbar: ReactNode;
  footer: ReactNode;
}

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
  apparition,
  busy,
  onRelic,
  onHear,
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

  // ── apparitions: the words conjure other plates over the scene ──
  const [ghost, setGhost] = useState<PlateId | null>(null);
  useEffect(() => {
    if (apparition) setGhost(apparition);
  }, [apparition]);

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

      {/* apparitions: other plates bleeding through the words */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-[2200ms]"
        style={{ opacity: apparition && apparition !== cfg.plate ? 0.34 : 0 }}
      >
        {ghost && (
          <img
            key={ghost}
            src={PLATE_BY_ID[ghost].src}
            alt=""
            className="h-full w-full object-cover"
            style={{
              mixBlendMode: "screen",
              filter: "blur(2px) saturate(1.2)",
              WebkitMaskImage: "radial-gradient(75% 70% at 50% 45%, #000 20%, transparent 100%)",
              maskImage: "radial-gradient(75% 70% at 50% 45%, #000 20%, transparent 100%)",
            }}
          />
        )}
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

      <div className="absolute inset-x-0 top-0 z-30">{topbar}</div>
      <div className="absolute inset-x-0 bottom-0 z-30">{footer}</div>
    </div>
  );
}
