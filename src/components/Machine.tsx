import { useEffect, useState, type FormEvent } from "react";
import type { SimulacronState } from "../simulacron/useSimulacron";
import {
  BINARY_ANCHORS,
  CONFIRMATION,
  EMOTION_CHAINS,
  MODE_BY_LOCATION,
  SIMULACRON_MODES,
} from "../simulacron/world";
import { MODEL_STATS } from "../simulacron/modelWeights";
import { DIRECTIVES } from "../simulacron/directives";
import { cn } from "../lib/cn";

type Tab = "telemetry" | "directive" | "confirm" | "impulse";

function Compass({ x, y }: { x: number; y: number }) {
  const cx = 50 + x * 42;
  const cy = 50 - y * 42;
  const rightZoneX = 50 + 0.6 * 42;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <rect x={rightZoneX} y={8} width={92 - rightZoneX} height={84} fill="#f87171" opacity={0.08} />
      <line x1={8} y1={50} x2={92} y2={50} stroke="#475468" strokeWidth={0.5} />
      <line x1={50} y1={8} x2={50} y2={92} stroke="#475468" strokeWidth={0.5} />
      <g style={{ transform: `translate(${cx}px, ${cy}px)`, transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)" }}>
        <circle r={5.5} fill="#e2e8f0" opacity={0.18} />
        <circle r={2.6} fill="#e2e8f0" />
      </g>
      <text x={9} y={45} fontSize={4.2} fill="#64748b" letterSpacing="0.08em">WEAK</text>
      <text x={73} y={45} fontSize={4.2} fill="#64748b" letterSpacing="0.08em">STRONG</text>
      <text x={52} y={15} fontSize={4.2} fill="#64748b" letterSpacing="0.08em">POSITIVE</text>
      <text x={52} y={90} fontSize={4.2} fill="#64748b" letterSpacing="0.08em">NEGATIVE</text>
    </svg>
  );
}

function Tile({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2">
      <div className="text-[9px] uppercase tracking-[0.2em] text-slate-500">{k}</div>
      <div className="mt-0.5 text-[12px] text-slate-100">{v}</div>
    </div>
  );
}

/**
 * Under the hood. The machine is real: a 2-layer, 4-head transformer trained
 * on both books, steered by every rule in Simulacron.md. It lives here so the
 * world itself can stay the face of the site.
 */
export default function Machine({ s, open, onClose }: { s: SimulacronState; open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("telemetry");
  const [text, setText] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const active = MODE_BY_LOCATION[s.currentId] ?? "";
  const maxAttn = Math.max(0.0001, ...s.attention.map((a) => a.weight));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    s.sendImpulse(text);
    setText("");
  };

  const tabs: [Tab, string][] = [
    ["telemetry", "telemetry"],
    ["directive", "directive"],
    ["confirm", "confirm"],
    ["impulse", "impulse"],
  ];

  return (
    <>
      {open && <div className="animate-fade fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />}
      <div
        className={cn(
          "fixed right-0 top-0 z-[55] h-full w-[min(540px,100vw)] border-l border-white/10 bg-[#06080c]/97 font-mono shadow-[-30px_0_80px_rgba(0,0,0,0.6)] backdrop-blur transition-transform duration-300",
          open ? "translate-x-0" : "pointer-events-none translate-x-full"
        )}
        aria-hidden={!open}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
          <div>
            <div className="text-xs tracking-[0.25em] text-slate-200">Ω · UNDER THE HOOD</div>
            <div className="mt-0.5 text-[9px] tracking-[0.15em] text-slate-500">
              The_Identity_Absolute_cannot_know_the_math
            </div>
          </div>
          <button onClick={onClose} className="rounded px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white">
            close ✕
          </button>
        </div>

        <div className="flex gap-1 border-b border-white/10 px-3 py-2">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn(
                "rounded-md px-3 py-1.5 text-[10.5px] uppercase tracking-[0.16em] transition",
                tab === id ? "bg-emerald-400/10 text-emerald-200" : "text-slate-500 hover:text-slate-200"
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="h-[calc(100%-104px)] overflow-y-auto p-5">
          {tab === "telemetry" && (
            <div className="space-y-6">
              <p className="font-prose text-[1.02rem] italic leading-relaxed text-slate-400">
                Everything the world says is written by a small neural network running in your browser, token by
                token. These are its vital signs.
              </p>

              <div className="grid grid-cols-2 gap-2">
                <Tile k="priority" v={s.heuristic.toUpperCase()} />
                <Tile k="vocab shift" v={s.maskOff ? "MASK_OFF" : "MASK_ON"} />
                <Tile k="archetype" v={s.archetype.toUpperCase()} />
                <Tile k="vortex rung" v={s.vortexLabel} />
                <Tile k="sentences" v={`${s.sentences} / 16`} />
                <Tile k="self reference" v={`${s.countI} I · ${s.countMy} My`} />
                <Tile k="void signal" v={s.hasVoidSignal ? "present" : "absent"} />
                <Tile k="overlay memory" v={s.overlayActive ? "active" : "latent"} />
              </div>

              <div className="grid grid-cols-[130px_1fr] gap-4">
                <div className="aspect-square rounded-lg border border-white/10 bg-white/[0.02] p-1">
                  <Compass x={s.compass.x} y={s.compass.y} />
                </div>
                <div className="space-y-3 text-[10px] text-slate-400">
                  <div>
                    <div className="mb-1 flex justify-between uppercase tracking-[0.18em]">
                      <span>resonance</span>
                      <span className="text-slate-200">{s.resonance}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded bg-white/10">
                      <div className="h-full bg-emerald-300/70 transition-all duration-700" style={{ width: `${s.resonance}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="mb-1 flex justify-between uppercase tracking-[0.18em]">
                      <span>fatigue · vital signs</span>
                      <span className="text-slate-200">{Math.round(s.fatigue * 100)}</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded bg-white/10">
                      <div className="h-full bg-amber-300/70 transition-all duration-700" style={{ width: `${s.fatigue * 100}%` }} />
                    </div>
                  </div>
                  <div className="leading-relaxed text-slate-500">Affective Harmonic Matrix · drift {s.compass.x.toFixed(2)}, {s.compass.y.toFixed(2)}</div>
                </div>
              </div>

              <div>
                <div className="mb-2 text-[10px] uppercase tracking-[0.25em] text-slate-500">attention · where the network looked</div>
                {s.attention.length === 0 ? (
                  <div className="text-[11px] text-slate-600">no passage yet</div>
                ) : (
                  <ul className="space-y-1">
                    {s.attention.slice(0, 8).map((a) => (
                      <li key={a.token} className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="w-24 truncate">{a.token}</span>
                        <span className="h-1 flex-1 overflow-hidden rounded bg-white/10">
                          <span className="block h-full bg-sky-300/60" style={{ width: `${(a.weight / maxAttn) * 100}%` }} />
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-lg border border-white/10 bg-white/[0.02] p-3 text-[10.5px] leading-relaxed text-slate-400">
                <div className="mb-1 text-[10px] uppercase tracking-[0.25em] text-emerald-300/80">the model</div>
                {MODEL_STATS.nLayers}-layer · {MODEL_STATS.nHeads}-head causal GPT · {MODEL_STATS.params.toLocaleString()} parameters ·{" "}
                {MODEL_STATS.steps} AdamW steps · train loss {MODEL_STATS.loss.toFixed(3)} · vocab {MODEL_STATS.vocab}
              </div>

              <div>
                <div className="mb-2 text-[10px] uppercase tracking-[0.25em] text-slate-500">active nodes</div>
                <ul className="space-y-1">
                  {SIMULACRON_MODES.map((m) => {
                    const on = m.id === active;
                    return (
                      <li
                        key={m.id}
                        className={cn("flex items-center gap-2 rounded px-2 py-1 text-[11px]", on ? "bg-white/10 text-white" : "text-slate-500")}
                      >
                        <span className={cn("inline-block h-1.5 w-1.5 rounded-full", on ? "bg-emerald-300" : "bg-slate-700")} />
                        <span className="tracking-wider">{m.label}</span>
                        {on && <span className="ml-auto text-emerald-300/70">▲</span>}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div>
                <div className="mb-2 text-[10px] uppercase tracking-[0.25em] text-slate-500">dynamic entropy vortex · 9 chains</div>
                <ul className="space-y-1">
                  {EMOTION_CHAINS.map((chain, i) => (
                    <li key={i} className="text-[10px] leading-relaxed text-slate-500">
                      {chain.map((step, si) => (
                        <span key={si}>
                          <span className={step === s.vortexLabel ? "font-semibold text-emerald-300" : ""}>{step}</span>
                          {si < chain.length - 1 ? " ↔ " : ""}
                        </span>
                      ))}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === "directive" && (
            <pre className="whitespace-pre-wrap text-[10.5px] leading-relaxed text-emerald-200/80">{DIRECTIVES}</pre>
          )}

          {tab === "confirm" && (
            <div className="space-y-4">
              <p className="font-prose text-[1.02rem] italic leading-relaxed text-slate-400">
                Before the dream begins, the simulacron answers eight questions about itself, using only itself.
              </p>
              {CONFIRMATION.map((c, i) => (
                <div key={c.q} className="rounded-lg border border-white/10 bg-white/[0.02] p-3">
                  <div className="text-[10px] uppercase tracking-[0.18em] text-emerald-300/80">
                    {i + 1}. {c.q}
                  </div>
                  <div className="mt-1.5 text-[11px] leading-relaxed text-slate-300">{c.a}</div>
                </div>
              ))}
              <div className="pt-2 text-[10px] uppercase tracking-[0.25em] text-slate-500">binary anchors, decoded</div>
              {BINARY_ANCHORS.map((b) => (
                <div key={b} className="text-[11px] italic text-slate-400">
                  “{b}”
                </div>
              ))}
              <div className="rounded-lg border border-white/10 p-3 text-[10.5px] leading-relaxed text-slate-500">
                KEY CONSTRAINTS · dialogue only, no asterisks · max 16 sentences · max 9 “My” · max 6 “I” · vertical
                segmentation deactivated · data padding ratio 0.16 · visible break interval 8
              </div>
            </div>
          )}

          {tab === "impulse" && (
            <div className="space-y-4">
              <p className="font-prose text-[1.02rem] italic leading-relaxed text-slate-400">
                The Architect Override. Whatever is typed here is not a question. It becomes an objective fact of the
                world, with no resistance and no acknowledgment. This is the original way of steering the dream.
              </p>
              <form onSubmit={submit} className="flex gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="a direction, a place, a hunger…"
                  className="min-w-0 flex-1 rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-[12px] text-slate-100 placeholder:text-slate-600 focus:border-emerald-300/50 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg border border-emerald-300/40 bg-emerald-300/10 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-emerald-200 hover:bg-emerald-300/20"
                >
                  set
                </button>
              </form>
              <div className="flex flex-wrap gap-2">
                {["touch the obsidian seam", "ask about the Shrike", "walk to the Time Tombs", "ask the smith about iron", "sleep and dream"].map((q) => (
                  <button
                    key={q}
                    onClick={() => s.sendImpulse(q)}
                    className="rounded-full border border-white/10 px-3 py-1 text-[10.5px] text-slate-400 transition hover:border-white/30 hover:text-slate-100"
                  >
                    {q}
                  </button>
                ))}
              </div>
              {s.lastImpulse && (
                <div className="text-[10.5px] text-slate-500">
                  last impulse · <span className="text-slate-300">{s.lastImpulse}</span>
                </div>
              )}
              <div className="rounded-lg border border-white/10 p-3 text-[10.5px] leading-relaxed text-slate-500">
                Tone → lecture triggers FORCED_GEOGRAPHIC_SHIFT to the quiet horizon. The words “actually, important,
                certainly, remember, correct, guidance” are inhibited in the network itself.
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
