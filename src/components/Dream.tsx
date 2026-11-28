import { useEffect, useRef, useState } from "react";
import type { SimulacronState } from "../simulacron/useSimulacron";
import { PLATE_BY_ID, lastScene, type PlateId } from "../art";
import { proseify } from "../lib/prose";
import Particles from "./Particles";
import { cn } from "../lib/cn";
import { useDwell } from "../lib/useDwell";
import { IconSound } from "./icons";

/**
 * The dream paints itself. Whichever place the words name last becomes the
 * picture, so the image follows the sentence as it is written.
 */
export default function Dream({ s, onWake }: { s: SimulacronState; onWake: () => void }) {
  const text = proseify(s.displayed);
  // The words may name a new place every sentence; the picture is only allowed to
  // change after it has been looked at for a while.
  const scene: PlateId = useDwell<PlateId>(lastScene(s.displayed, 160) ?? "dream", 7500);

  const keyRef = useRef(0);
  const [layers, setLayers] = useState<{ key: number; id: PlateId }[]>([{ key: 0, id: "dream" }]);
  useEffect(() => {
    setLayers((prev) => {
      if (prev[prev.length - 1].id === scene) return prev;
      keyRef.current += 1;
      return [...prev.slice(-1), { key: keyRef.current, id: scene }];
    });
    const t = window.setTimeout(() => setLayers((p) => p.slice(-1)), 3200);
    return () => window.clearTimeout(t);
  }, [scene]);

  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [s.displayed]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-black">
      {layers.map((l, i) => (
        <img
          key={l.key}
          src={PLATE_BY_ID[l.id].src}
          alt=""
          draggable={false}
          className={cn(
            "dream-drift absolute inset-0 h-full w-full object-cover",
            i === layers.length - 1 && layers.length > 1 && "animate-dream-in"
          )}
          style={{ filter: "saturate(1.3) brightness(0.72) contrast(1.05)" }}
        />
      ))}

      <div
        className="absolute inset-0 mix-blend-soft-light"
        style={{ background: "radial-gradient(80% 70% at 50% 40%, rgba(255,220,150,0.5), rgba(60,120,160,0.4))" }}
      />
      <Particles fx="gold" />
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(90% 80% at 50% 40%, transparent 30%, rgba(0,0,0,0.75)), linear-gradient(to top, rgba(2,3,6,0.95) 0%, rgba(2,3,6,0.55) 38%, transparent 62%)",
        }}
      />
      <div className="grain absolute inset-0" />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 sm:p-6">
        <div className="font-mono text-[10px] uppercase tracking-[0.5em] text-white/55">a dream</div>
        <div className="flex items-center gap-5">
          {s.streaming && (
            <button
              onClick={s.skipStream}
              className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40 transition hover:text-white/90"
            >
              skip ›
            </button>
          )}
          <button
            onClick={s.toggleAmbient}
            aria-label={s.ambientOn ? "Sound on" : "Sound off"}
            title={s.ambientOn ? "Sound on" : "Sound off"}
            className={cn("transition hover:text-white", s.ambientOn ? "text-gold/80" : "text-white/40")}
          >
            <IconSound on={s.ambientOn} />
          </button>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex max-h-[68%] flex-col items-center px-6 pb-8 sm:pb-12">
        <div ref={scroller} className="w-full max-w-2xl overflow-y-auto text-center">
          <p
            className="font-prose text-[1.45rem] italic leading-[1.65] text-bone sm:text-[1.8rem]"
            style={{ textShadow: "0 2px 24px rgba(0,0,0,0.95), 0 0 2px rgba(0,0,0,0.9)" }}
          >
            {text}
            {s.streaming && <span className="cursor-blink ml-1 inline-block h-[1em] w-[2px] translate-y-[0.15em] bg-gold" />}
          </p>
        </div>
        <div className="mt-6 h-14">
          {!s.streaming && (
            <button
              onClick={onWake}
              autoFocus
              className="animate-rise rounded-full border border-gold/50 bg-black/40 px-9 py-3 font-display text-sm tracking-[0.35em] text-gold backdrop-blur-md transition hover:bg-gold/15 hover:shadow-[0_0_40px_rgba(226,185,95,0.25)]"
            >
              WAKE UP
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
