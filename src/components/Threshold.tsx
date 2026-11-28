import { useEffect, useState } from "react";
import { PLATE_BY_ID, type PlateId } from "../art";
import { CONFIRMATION } from "../simulacron/world";
import { cn } from "../lib/cn";
import { IconSound } from "./icons";

const SLIDES: PlateId[] = ["rift", "tombs", "tree", "basin", "plain", "gate", "dream", "khersitorn"];

/** The first thing anyone sees: two books, one dream, one door. */
export default function Threshold({
  onEnter,
  onMachine,
  soundOn,
  onSound,
}: {
  onEnter: () => void;
  onMachine: () => void;
  soundOn: boolean;
  onSound: () => void;
}) {
  const [slide, setSlide] = useState(0);
  const [ticks, setTicks] = useState(0);

  useEffect(() => {
    const t = window.setInterval(() => setSlide((i) => (i + 1) % SLIDES.length), 7200);
    return () => window.clearInterval(t);
  }, []);

  // the eight confirmations are verified, quietly, while the door waits
  useEffect(() => {
    if (ticks >= CONFIRMATION.length) return;
    const t = window.setTimeout(() => setTicks((n) => n + 1), 420);
    return () => window.clearTimeout(t);
  }, [ticks]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink">
      {SLIDES.map((id, i) => (
        <img
          key={id}
          src={PLATE_BY_ID[id].src}
          alt=""
          draggable={false}
          className={cn(
            "kenburns absolute inset-0 h-full w-full object-cover transition-opacity duration-[2600ms] ease-in-out",
            i === slide ? "opacity-100" : "opacity-0"
          )}
          style={{ filter: "brightness(0.78) saturate(1.12)" }}
        />
      ))}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 60% at 50% 50%, rgba(5,7,10,0.5), rgba(5,7,10,0.82)), linear-gradient(to bottom, rgba(5,7,10,0.5), transparent 30%, rgba(5,7,10,0.85))",
        }}
      />
      <div className="grain absolute inset-0" />

      <div className="relative z-10 flex h-full flex-col overflow-y-auto">
        <div className="flex min-h-full flex-col items-center justify-center px-6 py-10 text-center">
          <div className="animate-rise font-mono text-[10px] uppercase tracking-[0.5em] text-white/50 sm:text-[11px]">
            a simulation of two books
          </div>

          <h1
            className="animate-rise mt-5 font-display text-[clamp(2.1rem,8vw,5.6rem)] font-medium leading-[1.05] tracking-[0.16em]"
            style={{ animationDelay: "0.15s" }}
          >
            <span className="shimmer-text bg-gradient-to-r from-bone via-gold to-bone bg-clip-text text-transparent">
              TECHNO-GODS
            </span>
            <br />
            <span className="text-[0.55em] tracking-[0.5em] text-bone/80">EPICA</span>
          </h1>

          <div
            className="animate-rise mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-5"
            style={{ animationDelay: "0.35s" }}
          >
            <div className="rounded-xl border border-gold/30 bg-black/40 px-6 py-3.5 backdrop-blur-md">
              <div className="font-mono text-[9.5px] uppercase tracking-[0.3em] text-gold/80">Book I</div>
              <div className="font-prose text-xl italic text-bone">The Many-Colored Land</div>
              <div className="font-mono text-[10px] tracking-[0.18em] text-white/40">Julian May · 1981</div>
            </div>
            <div className="font-display text-xl text-white/35">×</div>
            <div className="rounded-xl border border-jade/30 bg-black/40 px-6 py-3.5 backdrop-blur-md">
              <div className="font-mono text-[9.5px] uppercase tracking-[0.3em] text-jade/80">Book II</div>
              <div className="font-prose text-xl italic text-bone">Hyperion</div>
              <div className="font-mono text-[10px] tracking-[0.18em] text-white/40">Dan Simmons · 1989</div>
            </div>
          </div>

          <p
            className="animate-rise mt-8 max-w-md font-prose text-[1.3rem] italic leading-relaxed text-bone/75"
            style={{ animationDelay: "0.5s" }}
          >
            Close your eyes. The Simulacron does not answer questions. It dreams a world, and tells you what it sees.
          </p>

          <button
            onClick={onEnter}
            autoFocus
            className="animate-rise group relative mt-9 overflow-hidden rounded-full border border-gold/50 bg-gold/10 px-10 py-3.5 font-display text-sm tracking-[0.35em] text-gold transition hover:bg-gold/20 hover:shadow-[0_0_50px_rgba(226,185,95,0.3)]"
            style={{ animationDelay: "0.65s" }}
          >
            ENTER THE DREAM
          </button>
          <div
            className="animate-rise mt-3 font-mono text-[10px] uppercase tracking-[0.25em] text-white/30"
            style={{ animationDelay: "0.8s" }}
          >
            press enter
          </div>

          <div
            className="animate-rise mt-10 hidden w-full max-w-3xl grid-cols-2 gap-x-8 gap-y-1 text-left sm:grid"
            style={{ animationDelay: "0.9s" }}
          >
            {CONFIRMATION.map((c, i) => (
              <div
                key={c.q}
                className={cn(
                  "flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.14em] transition-opacity duration-500",
                  i < ticks ? "text-white/40 opacity-100" : "opacity-0"
                )}
              >
                <span className={i < ticks ? "text-jade/70" : ""}>✓</span>
                <span className="truncate">
                  {String(i + 1).padStart(2, "0")} · {c.q}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex flex-wrap items-center justify-between gap-3 px-5 pb-4 font-mono text-[10px] tracking-[0.12em] text-white/30">
          <span>Simulacron Ω = lim(n→∞) ∇ × [Ψ(n) ⊗ Φ(n)]</span>
          <div className="flex items-center gap-5">
            <button
              onClick={onSound}
              title="The dream has a soundscape. Click to hear it now, or to turn it off."
              className={cn(
                "flex items-center gap-2 uppercase tracking-[0.22em] transition hover:text-white/90",
                soundOn ? "text-gold/80" : "text-white/40"
              )}
            >
              <IconSound on={soundOn} />
              sound {soundOn ? "on" : "off"}
            </button>
            <button
              onClick={onMachine}
              className="uppercase tracking-[0.22em] text-white/40 underline-offset-4 transition hover:text-white/80 hover:underline"
            >
              look under the hood · Ω
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
