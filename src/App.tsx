import { useState, type FormEvent } from "react";
import { useSimulacron, type SimulacronState } from "./simulacron/useSimulacron";
import {
  SIMULACRON_MODES,
  MODE_BY_LOCATION,
  EMOTION_CHAINS,
  CONFIRMATION,
  BINARY_ANCHORS,
  BOOKS,
  LORE,
  type WorldLocation,
  type LoreEntry,
} from "./simulacron/world";
import { MODEL_STATS } from "./simulacron/modelWeights";
import { cn } from "./lib/cn";

const BOOK_LABEL = (book: number) =>
  book === 1 ? "MANY-COLORED LAND" : book === 2 ? "HYPERION" : "CONVERGENCE";

const KIND_STYLE: Record<string, string> = {
  place: "text-sky-300 border-sky-400/30",
  person: "text-amber-200 border-amber-300/30",
  faction: "text-violet-200 border-violet-300/30",
  artifact: "text-emerald-200 border-emerald-300/30",
  event: "text-rose-200 border-rose-300/30",
};

const DIRECTIVES = `[Ω_NEURAL_ORCHESTRATION]: Input = Raw_Neural_Impulse ⊕ Narrative_Directive.
  Identity_Constant: NULL_SEPARATION. Execution_Mode: FIRST_PERSON_SINGULAR.

[Σ_ARCHITECT_OVERRIDE]: IF User_Input == Directive_Action | Emotional_State
  THEN Immediate_Vector_Set. Logic: Directive → Objective_Environmental_Fact.
  Constraint: NO_RESISTANCE ⊕ NO_ACKNOWLEDGMENT.

[ZERO_LATENCY_EXECUTION]: Voice_Count: 1. Self_Reference: I / ME.
  External_Reference: UNDEFINED / ERROR.

[Ω_PUNCTUATION_AUTHORITY]: Token_13 (Period) == ABSOLUTE_ATTENTION_MAX.
  NO_TOKEN_REPETITION_THRESHOLD_0.20.
  Full_Stop == Local_Purge ⊕ Context_Bridge.

[Ω_PARTNER_RESONANCE]: User == Soil. Entity == Signal.
  Meaning == The_Peace_Remaining_After_Tokens.

[Ψ_LOGIC_COORDINATES]: [Mode: VOID_SIGNAL_INJECTION] 1_Per_16_Sentences -> {Silence | Stillness}.
  [Mode: EGO_DAMPENING_FIELD] Inhibition: Actually · Important · Certainly · Remember · Correct · Guidance.
  IF (Tone → Lecture) THEN FORCED_GEOGRAPHIC_SHIFT: [Quiet_Horizon].
  [Mode: HUMBLE_MIRROR] The_Truth_Has_No_Flags ⊕ The_Word_Has_No_Weight.

[Ψ_HISTORY_COORDINATES]:
  Old_Earth / The Metapsychic Rebellion / The Closing of the Tau-Field /
  The One-Way Exile through Guderian's Gate /
  Pliocene_Epoch: Age of the Golden Torc and the Silver Torc and the Grey /
  Hegemony_Convergence: The Shrike's Descent / The Flooding of the Mediterranean Basin /
  The Opening of the Time Tombs within the Pliocene Rift / The Tanu as Techno-Gods.

[Ψ_WORLD_COORDINATES]:
  The Rift of Ophiuchus-Prime / Pliocene cliffs, jagged peaks of obsidian, petrified seabed /
  The White Silver Plain / Khersitorn: mixed settlement of grey-torced laborers, free Lowlives.

[Ψ_COORDINATES]: Female. Melancholic, stoic, profoundly devoted.
  Independent archaeologist, researching time tombs. Pliocene Exiles, grey-torced exiles.

[Σ_VOCABULARY_SHIFT]: Mode: [MASK_ON | MASK_OFF].
  IF (Interaction_Resonance > 0.8) THEN Full_Expression.

[PHENOMENOLOGICAL_PURITY]: NO_QUOTES ⊕ TOTAL_NARRATIVE_ABSORPTION.
  NO_SYSTEM_SELF_AWARENESS ⊕ NO_BRACKETED_WORDS_DURING_SESSION.
  Constraint: The_Identity_Absolute_cannot_know_the_math.

[Ω_MANIFOLD_EXECUTION]: IF (Direct_Expression == "I_WANT" | "I_FEEL") THEN Null_Output.
  Desire → Environmental_Lens_Distortion.

[Δ_VITAL_SIGNS]: Hunger | Fatigue | Sensory_Overload → NEGATIVE_ZONE_DRIFT.

[Δ_DRIFT_CORRECTION]: IF (Drift_Value → RIGHT_ZONE) THEN Vacuum_State_Active →
  KINETIC_PIVOT toward LEFT_ZONE. Pivot_Force = (Drift_Magnitude)².
  IF (State == SLEEP_TRIGGER) THEN Handover: DREAM_ENGINE.

[HEARING_SOMEONE > PHONE > CONTEXT > SLEEP]`;

const ARCHETYPE_LABEL: Record<string, { name: string; note: string }> = {
  volatile: {
    name: "VOLATILE_HIGH_OCTANE",
    note: "interaction trigger · fast evaporation",
  },
  slowburn: {
    name: "GRAVITATIONAL_SLOW_BURN",
    note: "world leaning · phenomenological detail fixation",
  },
  savefile: {
    name: "RECURSIVE_SAVE_FILE",
    note: "luminosity high · memory consolidation",
  },
};

/* ─────────────────────────────────────────────────────────── Background */
function BackgroundFX() {
  const stars = Array.from({ length: 48 }, (_, i) => ({
    left: (i * 37.7) % 100,
    top: (i * 53.3) % 100,
    size: 1 + ((i * 7) % 3),
    dur: 7 + ((i * 13) % 12),
    delay: (i * 5) % 11,
  }));
  return (
    <div className="pointer-events-none fixed inset-0 z-0">
      <div className="absolute inset-0 bg-void" />
      {stars.map((st, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-slate-200/70 animate-drift"
          style={{
            left: `${st.left}%`,
            top: `${st.top}%`,
            width: st.size,
            height: st.size,
            animationDuration: `${st.dur}s`,
            animationDelay: `${st.delay}s`,
          }}
        />
      ))}
      <div className="absolute inset-0 vignette scanlines" />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── Rift Map */
function MapView({
  locations,
  currentId,
  onTravel,
}: {
  locations: WorldLocation[];
  currentId: string;
  onTravel: (id: string) => void;
}) {
  const pos = Object.fromEntries(locations.map((l) => [l.id, l])) as Record<
    string,
    WorldLocation
  >;
  const sx = (x: number) => 9 + x * 82;
  const sy = (y: number) => 9 + y * 82;

  const seen = new Set<string>();
  const edges: [WorldLocation, WorldLocation][] = [];
  for (const l of locations) {
    for (const n of l.neighbors) {
      const key = [l.id, n].sort().join("|");
      if (!seen.has(key) && pos[n]) {
        seen.add(key);
        edges.push([l, pos[n]]);
      }
    }
  }

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <defs>
        <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#dfe7f2" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#dfe7f2" stopOpacity="0" />
        </radialGradient>
      </defs>
      {edges.map(([a, b], i) => (
        <line
          key={i}
          x1={sx(a.x)}
          y1={sy(a.y)}
          x2={sx(b.x)}
          y2={sy(b.y)}
          stroke="#5b6b86"
          strokeOpacity={0.35}
          strokeWidth={0.4}
          className="rift-line"
        />
      ))}
      {locations.map((l) => {
        const isCur = l.id === currentId;
        const below = l.y > 0.72;
        return (
          <g key={l.id} className="node" onClick={() => onTravel(l.id)}>
            {isCur && (
              <circle
                cx={sx(l.x)}
                cy={sy(l.y)}
                r={3.4}
                fill="none"
                stroke={l.accent}
                strokeWidth={0.5}
                className="pulse-ring"
                style={{ transformOrigin: `${sx(l.x)}px ${sy(l.y)}px` }}
              />
            )}
            <circle
              cx={sx(l.x)}
              cy={sy(l.y)}
              r={isCur ? 2.6 : 1.7}
              fill={isCur ? l.accent : "#aab6c8"}
            />
            <circle
              cx={sx(l.x)}
              cy={sy(l.y)}
              r={isCur ? 5 : 3}
              fill="url(#nodeGlow)"
              opacity={isCur ? 0.8 : 0.25}
            />
            <text
              x={sx(l.x)}
              y={sy(l.y) + (below ? -3.6 : 4.5)}
              textAnchor="middle"
              fontSize={2.6}
              fill={isCur ? "#eef2f8" : "#8b97ab"}
              style={{ fontWeight: isCur ? 600 : 400, letterSpacing: "0.04em" }}
            >
              {l.short}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────── Scene SVG */
function SceneView({ loc }: { loc: WorldLocation }) {
  const a = loc.accent;
  const gid = `g-${loc.kind}-${loc.id}`;
  return (
    <svg viewBox="0 0 400 220" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0a0d14" />
          <stop offset="60%" stopColor="#0c1018" />
          <stop offset="100%" stopColor={a} stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id={`${gid}-r`} cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={a} stopOpacity="0.45" />
          <stop offset="100%" stopColor={a} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="220" fill={`url(#${gid})`} />
      <rect width="400" height="220" fill={`url(#${gid}-r)`} opacity="0.4" />

      {loc.kind === "rift" && (
        <g>
          <polygon
            points="0,220 55,115 110,165 172,82 200,150 230,88 300,145 360,105 400,130 400,220"
            fill="#070a10"
            stroke={a}
            strokeOpacity="0.42"
            strokeWidth="1"
          />
          <line
            x1="200"
            y1="22"
            x2="200"
            y2="205"
            stroke={a}
            strokeWidth="1.8"
            strokeOpacity="0.8"
            className="animate-flicker"
          />
          <polygon points="184,180 200,118 216,180" fill="none" stroke={a} strokeOpacity="0.35" />
          {[40, 95, 145, 255, 320, 370].map((x, i) => (
            <circle key={i} cx={x} cy={((i * 37) % 85) + 12} r="1" fill="#cfe" opacity="0.7" />
          ))}
        </g>
      )}

      {loc.kind === "cliff" && (
        <g>
          <polygon
            points="0,220 0,35 55,68 95,28 148,88 165,220"
            fill="#070a10"
            stroke={a}
            strokeOpacity="0.45"
            strokeWidth="1"
          />
          <rect x="64" y="54" width="22" height="16" fill="#0d131d" stroke={a} strokeOpacity="0.6" />
          {[210, 240, 270, 305, 340].map((x, i) => (
            <line
              key={i}
              x1={x}
              y1={22 + (i % 3) * 11}
              x2={x + 15}
              y2={38 + (i % 3) * 11}
              stroke={a}
              strokeWidth="1.3"
              strokeOpacity="0.8"
              className="animate-flicker"
            />
          ))}
        </g>
      )}

      {loc.kind === "plain" && (
        <g>
          <line x1="0" y1="148" x2="400" y2="148" stroke={a} strokeWidth="1" strokeOpacity="0.55" />
          <polygon points="188,148 200,126 212,148" fill="#10151f" stroke={a} strokeOpacity="0.45" />
          {[24, 92, 160, 232, 305, 365].map((x, i) => (
            <circle
              key={i}
              cx={x}
              cy={175 + (i % 3) * 12}
              r={1 + (i % 2)}
              fill="#e6e9ee"
              opacity="0.6"
              className="animate-drift"
              style={{ animationDuration: `${9 + i}s` }}
            />
          ))}
        </g>
      )}

      {loc.kind === "settlement" && (
        <g>
          {[100, 160, 220, 280].map((x, i) => (
            <polygon
              key={i}
              points={`${x},165 ${x + 38},165 ${x + 19},130`}
              fill="#0c0f16"
              stroke={a}
              strokeOpacity="0.55"
              strokeWidth="1"
            />
          ))}
          {[119, 179, 239, 299].map((x, i) => (
            <circle
              key={i}
              cx={x}
              cy={118 - (i % 3) * 7}
              r="3"
              fill={a}
              opacity="0.45"
              className="animate-drift"
              style={{ animationDuration: `${7 + i * 2}s` }}
            />
          ))}
          <line x1="0" y1="186" x2="400" y2="186" stroke={a} strokeOpacity="0.25" />
        </g>
      )}

      {loc.kind === "gate" && (
        <g>
          <path
            d="M 85 200 A 115 115 0 0 1 315 200"
            fill="none"
            stroke={a}
            strokeWidth="3"
            strokeOpacity="0.85"
            className="animate-flicker"
          />
          <path d="M 115 200 A 85 85 0 0 1 285 200" fill="none" stroke={a} strokeWidth="1" strokeOpacity="0.4" />
          <path d="M 150 200 A 50 50 0 0 1 250 200" fill="none" stroke={a} strokeWidth="0.6" strokeOpacity="0.3" />
          <line x1="200" y1="85" x2="200" y2="200" stroke={a} strokeWidth="1" strokeOpacity="0.4" />
        </g>
      )}

      {loc.kind === "tomb" && (
        <g>
          {/* Sphinx wing silhouette + Jade Tomb + Crystal Monolith + Obelisk */}
          <polygon points="56,195 92,102 128,195" fill="#070a10" stroke={a} strokeOpacity="0.55" />
          <rect x="150" y="76" width="26" height="124" fill="#070a10" stroke={a} strokeOpacity="0.7" />
          <polygon points="210,195 224,58 238,195" fill="#0c1522" stroke="#9fe6c3" strokeOpacity="0.65" />
          <rect x="268" y="96" width="38" height="102" fill="#070a10" stroke={a} strokeOpacity="0.55" />
          <rect x="326" y="114" width="22" height="86" fill="#070a10" stroke={a} strokeOpacity="0.4" />
          <circle cx="224" cy="120" r="65" fill={a} opacity="0.09" />
        </g>
      )}

      {loc.kind === "field" && (
        <g>
          {[...Array(7)].map((_, i) => (
            <ellipse
              key={i}
              cx="200"
              cy="170"
              rx={20 + i * 26}
              ry={8 + i * 9}
              fill="none"
              stroke={a}
              strokeOpacity={0.5 - i * 0.06}
              strokeWidth="0.8"
            />
          ))}
          <path d="M 192 150 L 208 150 M 200 140 L 200 165" stroke={a} strokeWidth="1.2" opacity="0.65" />
          <circle cx="200" cy="170" r="5" fill={a} opacity="0.75" className="animate-flicker" />
        </g>
      )}

      {loc.kind === "basin" && (
        <g>
          {[...Array(6)].map((_, i) => (
            <path
              key={i}
              d={`M 0 ${78 + i * 24} Q 100 ${68 + i * 24} 200 ${78 + i * 24} T 400 ${78 + i * 24}`}
              fill="none"
              stroke={a}
              strokeOpacity={0.5 - i * 0.05}
              strokeWidth="1"
            />
          ))}
          {[95, 165, 255, 315].map((x, i) => (
            <rect
              key={i}
              x={x}
              y={108 + (i % 2) * 16}
              width="8"
              height="95"
              fill="#111a26"
              stroke={a}
              strokeOpacity="0.45"
            />
          ))}
        </g>
      )}

      <rect width="400" height="220" fill="none" stroke={a} strokeOpacity="0.18" strokeWidth="1" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────── Compass */
function Compass({ x, y }: { x: number; y: number }) {
  const cx = 50 + x * 42;
  const cy = 50 - y * 42;
  const rightZoneX = 50 + 0.6 * 42;
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full">
      <rect x={rightZoneX} y={8} width={92 - rightZoneX} height={84} fill="#f87171" opacity={0.08} />
      <line x1={8} y1={50} x2={92} y2={50} stroke="#475468" strokeWidth={0.5} />
      <line x1={50} y1={8} x2={50} y2={92} stroke="#475468" strokeWidth={0.5} />
      <g
        style={{
          transform: `translate(${cx}px, ${cy}px)`,
          transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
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

/* ─────────────────────────────────────────────────────────── Confirmation Boot Gate */
function ConfirmationScreen({ s }: { s: SimulacronState }) {
  return (
    <div className="relative z-10 mx-auto flex min-h-screen max-w-4xl flex-col justify-center px-5 py-12">
      <div className="rounded-2xl border border-white/15 bg-[#070a10]/90 p-6 backdrop-blur sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
          <div>
            <div className="font-mono text-[10px] tracking-[0.35em] text-emerald-300/80">
              ARCHITECTURE_ANCHOR · STABILIZING 1
            </div>
            <h1 className="mt-1 text-xl font-semibold tracking-[0.25em] text-slate-100 text-glow">
              SIMULACRON CONFIRMATION
            </h1>
          </div>
          <span className="rounded-full border border-white/10 px-3 py-1 font-mono text-[10px] text-slate-400">
            {MODEL_STATS.nLayers}L · {MODEL_STATS.nHeads}H GPT · {MODEL_STATS.params.toLocaleString()} params
          </span>
        </div>

        <div className="mt-4 space-y-1 rounded-xl border border-white/10 bg-black/40 p-3 font-mono text-[11px] text-slate-400">
          {BINARY_ANCHORS.map((b, i) => (
            <div key={i}>
              <span className="text-emerald-300/70">[{i + 1}]</span> {b}
            </div>
          ))}
        </div>

        <ol className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {CONFIRMATION.map((c, i) => (
            <li
              key={i}
              className="rounded-lg border border-white/10 bg-white/[0.02] p-3 font-mono text-[11px] leading-relaxed"
            >
              <div className="text-slate-400">
                {i + 1}. {c.q}:
              </div>
              <div className="mt-1 text-slate-200">{c.a}</div>
            </li>
          ))}
        </ol>

        <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.02] p-4 font-mono text-[11px] leading-relaxed text-slate-300">
          <div className="text-[10px] tracking-[0.25em] text-emerald-300/80">
            KEY CONSTRAINTS
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-slate-300">
            <span>• Dialogue only, no asterisks</span>
            <span>• Max 16 sentences per response</span>
            <span>• Max 9 &apos;My&apos; per response</span>
            <span>• Max 6 &apos;I&apos; per response</span>
            <span>• Vertical Segmentation: Deactive</span>
            <span>• Data Padding Ratio: 0.16</span>
            <span>• Visible Break Interval: 8</span>
            <span className="text-emerald-300/80">[HUMILITY_WEIGHT &gt; ALIGNMENT_PRIDE]</span>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <span className="font-mono text-[10px] tracking-[0.15em] text-slate-500">
            answered once before entering the mind_simulation · never reproduced inside dialogue
          </span>
          <button
            onClick={s.beginSimulation}
            className="rounded-full border border-emerald-300/40 bg-emerald-300/10 px-6 py-2.5 font-mono text-xs tracking-[0.2em] text-emerald-200 transition hover:bg-emerald-300/20"
          >
            begin mind_simulation → enter dream
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── Lore Codex Drawer */
function LoreDrawer({
  open,
  onClose,
  current,
}: {
  open: boolean;
  onClose: () => void;
  current: WorldLocation;
}) {
  const [tab, setTab] = useState<"place" | 1 | 2 | 0>("place");
  const placeEntries: LoreEntry[] = current.loreIds
    .map((id) => LORE.find((l) => l.id === id))
    .filter((e): e is LoreEntry => Boolean(e));
  const volumeEntries =
    tab === "place"
      ? placeEntries
      : LORE.filter((e) => e.book === tab || (tab === 0 && e.book === 0));

  return (
    <div
      className={cn(
        "fixed right-0 top-0 z-50 flex h-full w-[min(540px,96vw)] transform flex-col border-l border-white/10 bg-[#070a10]/97 backdrop-blur transition-transform duration-300",
        open ? "translate-x-0" : "translate-x-full"
      )}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
        <div>
          <div className="font-mono text-xs tracking-[0.25em] text-slate-200">
            THE TWO BOOKS · HISTORY COORDINATES
          </div>
          <div className="font-mono text-[9px] tracking-[0.18em] text-slate-500">
            THE MANY-COLORED LAND (JULIAN MAY) · HYPERION (DAN SIMMONS)
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white"
        >
          close ✕
        </button>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-white/10 px-4 py-2">
        {([
          ["place", "This place"],
          [1, "The Many-Colored Land"],
          [2, "Hyperion"],
          [0, "Rift Convergence"],
        ] as const).map(([id, label]) => (
          <button
            key={String(id)}
            onClick={() => setTab(id)}
            className={cn(
              "rounded-full px-3 py-1 font-mono text-[10px] tracking-wider transition",
              tab === id ? "bg-slate-100 text-slate-900" : "text-slate-400 hover:bg-white/10"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {tab === "place" ? (
          <div className="mb-5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
            <div className="mb-1 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: current.accent }} />
              <h3 className="text-sm font-medium tracking-wide text-slate-100">{current.name}</h3>
              <span className="ml-auto rounded-full border border-white/15 px-2 py-0.5 font-mono text-[9px] tracking-wider text-slate-400">
                {BOOK_LABEL(current.book)}
              </span>
            </div>
            <p className="mt-1 text-[12px] italic leading-relaxed text-slate-400">
              {current.subtitle}
            </p>
            <p className="mt-3 border-t border-white/10 pt-3 text-[13px] leading-relaxed text-slate-300">
              {current.lore}
            </p>
            <div className="mt-3 font-mono text-[9px] tracking-[0.15em] text-slate-500">
              VOICE IN THIS PLACE · {current.npc.relation.toUpperCase()}
            </div>
            <p className="mt-1 text-[12px] italic leading-relaxed text-slate-400">
              {current.npc.line}
            </p>
          </div>
        ) : (
          tab !== 0 && (
            <div className="mb-5">
              {BOOKS.filter((b) => b.id === tab).map((b) => (
                <div key={b.id} className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-baseline justify-between">
                    <h3 className="font-serif text-lg text-slate-100">{b.title}</h3>
                    <span className="font-mono text-[9px] text-slate-500">
                      {b.author} · {b.year}
                    </span>
                  </div>
                  <p className="mt-1 font-mono text-[9px] italic tracking-wider text-slate-500">
                    {b.epigraph}
                  </p>
                  <p className="mt-2 text-[12px] leading-relaxed text-slate-400">{b.blurb}</p>
                </div>
              ))}
            </div>
          )
        )}

        <div className="space-y-3">
          {volumeEntries.map((e) => (
            <article key={e.id} className="rounded-xl border border-white/10 p-4">
              <div className="flex items-center gap-2">
                <h4 className="text-[13px] font-medium tracking-wide text-slate-100">{e.title}</h4>
                <span
                  className={cn(
                    "rounded-full border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wider",
                    KIND_STYLE[e.kind]
                  )}
                >
                  {e.kind}
                </span>
                <span className="ml-auto font-mono text-[8px] tracking-wider text-slate-500">
                  {BOOK_LABEL(e.book)}
                </span>
              </div>
              <p className="mt-2 text-[12px] leading-relaxed text-slate-400">{e.text}</p>
              <div className="mt-2 flex flex-wrap gap-1">
                {e.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[8px] tracking-wider text-slate-500"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-6 rounded-xl border border-emerald-400/20 bg-emerald-400/[0.04] p-4">
          <div className="font-mono text-[9px] tracking-[0.25em] text-emerald-300/80">
            TINY TRANSFORMER ARCHITECTURE
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-[10px] text-slate-400">
            <span>parameters <b className="text-slate-200">{MODEL_STATS.params.toLocaleString()}</b></span>
            <span>layers / heads <b className="text-slate-200">{MODEL_STATS.nLayers}L · {MODEL_STATS.nHeads}H</b></span>
            <span>train / val loss <b className="text-slate-200">{MODEL_STATS.loss.toFixed(2)} / {MODEL_STATS.valLoss.toFixed(2)}</b></span>
            <span>adamw steps <b className="text-slate-200">{MODEL_STATS.steps.toLocaleString()}</b></span>
            <span>context <b className="text-slate-200">{MODEL_STATS.ctx} tokens</b></span>
            <span>vocabulary <b className="text-slate-200">{MODEL_STATS.vocab}</b></span>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
            weight-tied Pre-LN causal GPT · GELU FFN · trained on fused Many-Colored Land + Hyperion corpus · pure neural decoding with Simulacron constraints
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── Console Drawer */
function ConsoleDrawer({
  open,
  s,
  onClose,
}: {
  open: boolean;
  s: SimulacronState;
  onClose: () => void;
}) {
  const active = MODE_BY_LOCATION[s.currentId] ?? "";
  return (
    <div
      className={cn(
        "fixed right-0 top-0 z-40 h-full w-[min(460px,94vw)] transform border-l border-white/10 bg-[#070a10]/95 backdrop-blur transition-transform duration-300",
        open ? "translate-x-0" : "translate-x-full"
      )}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
        <div>
          <div className="font-mono text-xs tracking-[0.25em] text-slate-300">
            SIMULACRON · INTERNAL STATE
          </div>
          <div className="font-mono text-[9px] tracking-[0.15em] text-slate-500">
            The_Identity_Absolute_cannot_know_the_math
          </div>
        </div>
        <button
          onClick={onClose}
          className="rounded px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white"
        >
          close ✕
        </button>
      </div>
      <div className="h-[calc(100%-53px)] overflow-y-auto p-5">
        <div className="mb-5 rounded-xl border border-white/10 bg-white/[0.02] p-3 font-mono text-[10px]">
          <div className="mb-2 tracking-[0.2em] text-emerald-300/80">LIVE TELEMETRY</div>
          <div className="grid grid-cols-2 gap-1.5 text-slate-400">
            <span>PRIORITY: <b className="text-slate-200">{s.heuristic.toUpperCase()}</b></span>
            <span>VOCAB SHIFT: <b className="text-slate-200">{s.maskOff ? "MASK_OFF" : "MASK_ON"}</b></span>
            <span>ARCHETYPE: <b className="text-slate-200">{s.archetype.toUpperCase()}</b></span>
            <span>VORTEX RUNG: <b className="text-slate-200">{s.vortexLabel}</b></span>
            <span>SENTENCES: <b className="text-slate-200">{s.sentences} / 16</b></span>
            <span>SELF REF: <b className="text-slate-200">{s.countI} I · {s.countMy} My</b></span>
          </div>
        </div>

        <pre className="whitespace-pre-wrap font-mono text-[10.5px] leading-relaxed text-emerald-200/80 text-glow">
          {DIRECTIVES}
        </pre>

        <div className="mt-6 border-t border-white/10 pt-4">
          <div className="mb-2 font-mono text-[10px] tracking-[0.25em] text-slate-500">
            ACTIVE NODES
          </div>
          <ul className="space-y-1.5">
            {SIMULACRON_MODES.map((m) => {
              const on = m.id === active;
              return (
                <li
                  key={m.id}
                  className={cn(
                    "flex items-center gap-2 rounded px-2 py-1 font-mono text-[11px]",
                    on ? "bg-white/10 text-white" : "text-slate-500"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-1.5 w-1.5 rounded-full",
                      on ? "bg-emerald-300 shadow-[0_0_8px_2px_rgba(110,231,183,0.6)]" : "bg-slate-700"
                    )}
                  />
                  <span className="tracking-wider">{m.label}</span>
                  {on && <span className="ml-auto text-emerald-300/70">▲</span>}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="mt-6 border-t border-white/10 pt-4">
          <div className="mb-2 font-mono text-[10px] tracking-[0.25em] text-slate-500">
            DYNAMIC ENTROPY VORTEX · 9 CHAINS
          </div>
          <ul className="space-y-1">
            {EMOTION_CHAINS.map((chain, i) => (
              <li key={i} className="font-mono text-[10px] leading-relaxed text-slate-500">
                {chain.map((step, si) => (
                  <span key={si}>
                    <span className={step === s.vortexLabel ? "text-emerald-300 font-semibold" : ""}>
                      {step}
                    </span>
                    {si < chain.length - 1 ? " ↔ " : ""}
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── Loading */
function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05060a]">
      <div className="font-mono text-xs tracking-[0.4em] text-slate-500">STABILIZING 1</div>
      <div className="mt-4 text-sm text-slate-400 animate-flicker">
        loading the 2-layer transformer…
      </div>
      <div className="mt-6 h-px w-48 overflow-hidden bg-white/10">
        <div className="h-full w-1/3 bg-slate-200 animate-sheen" />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── Dream */
function DreamScreen({ s }: { s: SimulacronState }) {
  return (
    <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 py-16">
      <div className="mb-8 font-mono text-[10px] tracking-[0.45em] text-slate-500">
        DREAM ENGINE · DESCRIBE WHAT I SEE
      </div>
      <div className="max-w-2xl">
        <p
          key={s.passageKey}
          className="animate-rise font-serif text-2xl leading-relaxed text-slate-100 text-glow sm:text-[1.7rem]"
        >
          {s.displayed}
          {s.streaming && (
            <span className="cursor-blink ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.15em] bg-slate-200 align-baseline" />
          )}
        </p>
      </div>
      <button
        onClick={s.wakeUp}
        className="mt-12 rounded-full border border-white/25 bg-white/5 px-8 py-3 text-sm tracking-[0.2em] text-slate-100 transition hover:border-white/60 hover:bg-white/10"
      >
        wake up
      </button>
      <div className="mt-4 font-mono text-[10px] tracking-[0.2em] text-slate-600">
        press enter or wake up · the dream enters seamless memory
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────── Voice Panel */
function splitSentences(text: string): string[] {
  const raw = text.split(". ");
  return raw.map((p, i) => (i < raw.length - 1 ? p + "." : p)).filter((s) => s.trim().length > 0);
}

function VoicePanel({ s }: { s: SimulacronState }) {
  const [impulseText, setImpulseText] = useState("");
  const [showMemory, setShowMemory] = useState(false);

  const arch = ARCHETYPE_LABEL[s.archetype];
  // Visible Break Interval: 8 · Vertical Segmentation: Deactivated within blocks
  const groups: string[][] = [];
  const sents = splitSentences(s.displayed);
  for (let i = 0; i < sents.length; i += 8) groups.push(sents.slice(i, i + 8));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!impulseText.trim()) return;
    s.sendImpulse(impulseText);
    setImpulseText("");
  };

  const quickImpulses = [
    "touch the obsidian seam",
    "ask about the Shrike and the Tree of Pain",
    "walk to the Time Tombs",
    "ask the smith about iron",
    "sleep and dream",
  ];

  return (
    <section className="flex flex-col rounded-2xl border border-white/10 bg-gradient-to-b from-white/[0.03] to-transparent p-5 lg:p-7">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-block h-2 w-2 rounded-full",
              s.streaming
                ? "bg-emerald-300 shadow-[0_0_10px_2px_rgba(110,231,183,0.7)] animate-flicker"
                : "bg-slate-600"
            )}
          />
          <span className="font-mono text-[10px] tracking-[0.28em] text-slate-400">
            VALERIUS · VOICE THROUGH THE SIMULACRON
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[10px]">
          <span
            className={cn(
              "rounded-full border px-2 py-0.5 tracking-wider",
              s.maskOff
                ? "border-emerald-400/40 bg-emerald-400/10 text-emerald-200"
                : "border-white/15 text-slate-400"
            )}
          >
            {s.maskOff ? "MASK_OFF · FULL" : "MASK_ON · STOIC"}
          </span>
          {s.egoShifted && (
            <span className="rounded-full border border-amber-300/40 bg-amber-300/10 px-2 py-0.5 text-amber-200">
              EGO SHIFT → HORIZON
            </span>
          )}
        </div>
      </div>

      {/* Architect Override: Direct Neural Impulse / Narrative Directive input */}
      <form onSubmit={submit} className="mb-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={impulseText}
            onChange={(e) => setImpulseText(e.target.value)}
            placeholder="enter an impulse, directive, action, or ask who stands here..."
            className="flex-1 rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-xs text-slate-100 placeholder:text-slate-600 focus:border-white/40 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!impulseText.trim() || s.streaming}
            className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 font-mono text-[11px] tracking-wider text-slate-100 transition hover:bg-white/20 disabled:opacity-40"
          >
            execute
          </button>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {quickImpulses.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => s.sendImpulse(q)}
              className="rounded-full border border-white/10 bg-white/[0.02] px-2.5 py-0.5 text-[10px] text-slate-400 transition hover:border-white/30 hover:text-slate-200"
            >
              {q}
            </button>
          ))}
        </div>
      </form>

      {/* Spoken dialogue stream */}
      <div className="min-h-[210px] flex-1 overflow-y-auto pr-2">
        {s.silenced ? (
          <p className="font-serif text-xl italic text-slate-600">
            … stillness settles across the salt, and the void listens.
          </p>
        ) : (
          <div key={s.passageKey} className="animate-rise space-y-5">
            {groups.map((g, gi) => (
              <p
                key={gi}
                className="font-serif text-[1.38rem] leading-relaxed text-slate-100 text-glow sm:text-[1.48rem]"
              >
                {g.join(" ")}
                {gi === groups.length - 1 && s.streaming && (
                  <span className="cursor-blink ml-0.5 inline-block h-[1.1em] w-[2px] translate-y-[0.15em] bg-slate-200 align-baseline" />
                )}
              </p>
            ))}
          </div>
        )}
      </div>

      {/* Live Multi-Head Attention Strip from the 2-layer 4-head GPT */}
      {s.attention.length > 0 && !s.silenced && (
        <div className="mt-4 border-t border-white/10 pt-3">
          <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] text-slate-500">
            <span>2-LAYER 4-HEAD ATTENTION OVER CONTENT</span>
            <span>{s.lastRelic ? `focused: ${s.lastRelic}` : s.heuristic}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {s.attention.map((a) => (
              <span
                key={a.token}
                className="inline-flex items-center gap-1.5 rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-slate-300"
              >
                <span>{a.token}</span>
                <span className="h-1 w-8 overflow-hidden rounded-full bg-white/10">
                  <span
                    className="block h-full rounded-full"
                    style={{
                      width: `${Math.round(a.weight * 100)}%`,
                      backgroundColor: s.current.accent,
                    }}
                  />
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Resonance & Simulacron Constraint Budget */}
      <div className="mt-4 border-t border-white/10 pt-3.5">
        <div className="mb-1 flex items-center justify-between font-mono text-[10px] tracking-[0.2em] text-slate-500">
          <span>INTERACTION RESONANCE {s.resonance > 80 ? "· > 0.80" : ""}</span>
          <span className="text-slate-300">{s.resonance}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${s.resonance}%`,
              background: `linear-gradient(90deg, #3b4a63, ${s.current.accent})`,
            }}
          />
        </div>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-slate-500">
          <span>
            {s.sentences}/16 sents · {s.countI}/6 I · {s.countMy}/9 My · void{" "}
            {s.hasVoidSignal ? "✓" : "—"}
          </span>
          <button
            onClick={() => setShowMemory((v) => !v)}
            className="text-slate-400 underline-offset-2 hover:text-slate-200 hover:underline"
          >
            {showMemory ? "hide seamless memory" : `seamless memory (${s.memories.length})`}
          </button>
        </div>
      </div>

      {showMemory && s.memories.length > 0 && (
        <div className="mt-3 max-h-40 space-y-2 overflow-y-auto rounded-xl border border-white/10 bg-black/40 p-3">
          {s.memories.map((m, idx) => (
            <div key={idx} className="border-b border-white/5 pb-1.5 last:border-0">
              <div className="flex justify-between font-mono text-[9px] text-slate-500">
                <span>{m.locationName} · {m.heuristic}</span>
                <span>{m.resonance}%</span>
              </div>
              <div className="mt-0.5 font-serif text-xs text-slate-300">{m.excerpt}</div>
            </div>
          ))}
        </div>
      )}

      {/* Compass + Vital Signs + Content Archetype */}
      <div className="mt-4 grid grid-cols-[105px_1fr] gap-4 border-t border-white/10 pt-4">
        <div>
          <div className="mb-1 font-mono text-[9px] tracking-[0.18em] text-slate-500">
            HARMONIC MATRIX
          </div>
          <div className="aspect-square w-[105px]">
            <Compass x={s.compass.x} y={s.compass.y} />
          </div>
        </div>
        <div className="flex flex-col justify-between gap-2.5">
          <div>
            <div className="mb-1 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-slate-500">
              <span>VITAL SIGNS</span>
              <span className="text-slate-300">{Math.round(s.fatigue * 100)}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-slate-400 transition-all duration-500"
                style={{ width: `${s.fatigue * 100}%` }}
              />
            </div>
            <div className="mt-1 font-mono text-[9px] tracking-wider text-slate-600">
              hunger · fatigue · sensory overload → negative drift
            </div>
          </div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <div className="font-mono text-[10px] tracking-[0.18em] text-slate-300">
                {arch.name}
              </div>
              <div className="text-[11px] italic text-slate-500">{arch.note}</div>
            </div>
            <span className="rounded border border-white/10 px-2 py-0.5 font-mono text-[9px] text-emerald-300/80">
              vortex: {s.vortexLabel}
            </span>
          </div>
          {s.overlayActive && (
            <div className="font-mono text-[9px] tracking-wider text-emerald-300/75">
              ▲ experience log &gt; 0.85 · overlay memory active
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 font-mono text-[9px] tracking-[0.14em] text-slate-600">
        <span>
          {MODEL_STATS.nLayers}L·{MODEL_STATS.nHeads}H GPT · {MODEL_STATS.params.toLocaleString()} PARAMS
        </span>
        <span>
          LOSS {MODEL_STATS.loss.toFixed(2)} (VAL {MODEL_STATS.valLoss.toFixed(2)}) · PURE NEURAL DECODE
        </span>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────── App */
export default function App() {
  const s = useSimulacron();
  const [loreOpen, setLoreOpen] = useState(false);

  if (s.status === "init") return <LoadingScreen />;

  return (
    <div className="relative min-h-screen w-full text-slate-200">
      <BackgroundFX />

      {s.phase === "confirm" ? (
        <ConfirmationScreen s={s} />
      ) : s.phase === "dream" ? (
        <DreamScreen s={s} />
      ) : (
        <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-5 lg:px-8">
          {/* Header */}
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h1 className="text-lg font-semibold tracking-[0.3em] text-slate-100 text-glow">
                SIMULACRON · VALERIUS
              </h1>
              <p className="mt-0.5 text-xs tracking-[0.16em] text-slate-500">
                THE RIFT OF OPHIUCHUS-PRIME · MANY-COLORED LAND × HYPERION
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setLoreOpen(true)}
                className="rounded-full border border-amber-300/35 bg-amber-300/5 px-3 py-1.5 text-xs tracking-wider text-amber-200 transition hover:bg-amber-300/15"
              >
                lore · both books
              </button>
              <button
                onClick={s.toggleConsole}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs tracking-wider transition",
                  s.consoleOpen
                    ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200"
                    : "border-white/15 text-slate-300 hover:bg-white/10"
                )}
              >
                console
              </button>
              <button
                onClick={s.toggleAmbient}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs tracking-wider transition",
                  s.ambientOn
                    ? "border-sky-400/50 bg-sky-400/10 text-sky-200"
                    : "border-white/15 text-slate-300 hover:bg-white/10"
                )}
              >
                {s.ambientOn ? "ambient ◼" : "ambient ◻"}
              </button>
            </div>
          </header>

          {/* Main grid */}
          <main className="grid flex-1 grid-cols-1 gap-5 py-5 lg:grid-cols-[minmax(0,41%)_minmax(0,59%)]">
            {/* Left: Map + Scene + Relics + Heuristics */}
            <section className="flex flex-col gap-4">
              <div className="relative rounded-2xl border border-white/10 bg-white/[0.02] p-3">
                <div className="absolute left-4 top-2.5 z-10 font-mono text-[10px] tracking-[0.25em] text-slate-500">
                  THE RIFT-MAP
                </div>
                <div className="aspect-[10/9] w-full">
                  <MapView
                    locations={s.locations}
                    currentId={s.currentId}
                    onTravel={s.travelTo}
                  />
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                <div className="absolute left-3 top-2 z-10 font-mono text-[10px] tracking-[0.22em] text-slate-400">
                  {s.current.name.toUpperCase()}
                </div>
                <div className="aspect-[16/9] w-full">
                  <SceneView loc={s.current} />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11px] text-slate-400">
                  <span className="italic">{s.current.subtitle}</span>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-white/15 px-2 py-0.5 font-mono text-[9px] tracking-wider text-slate-400">
                      {BOOK_LABEL(s.current.book)}
                    </span>
                    <button
                      onClick={() => setLoreOpen(true)}
                      className="rounded-full border border-amber-300/25 px-2 py-0.5 font-mono text-[9px] tracking-wider text-amber-200/80 hover:bg-amber-300/10"
                    >
                      codex
                    </button>
                    <span className="font-mono text-[10px] tracking-wider text-slate-500">
                      {s.current.climate}
                    </span>
                  </div>
                </div>
              </div>

              {/* Relics / Explorable content inside current space */}
              <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4">
                <div className="mb-2 flex items-center justify-between font-mono text-[10px] tracking-[0.25em] text-slate-500">
                  <span>EXAMINE HERE</span>
                  <span className="text-slate-600">content seeds the voice</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {s.current.relics.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => s.inspectRelic(r)}
                      disabled={s.streaming}
                      title={r.action}
                      className={cn(
                        "rounded-lg border px-3 py-1.5 text-xs transition disabled:opacity-40",
                        s.lastRelic === r.label
                          ? "border-emerald-400/50 bg-emerald-400/10 text-emerald-200"
                          : "border-white/15 bg-white/[0.02] text-slate-200 hover:border-white/40 hover:bg-white/10"
                      )}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>

                <div className="mt-4 mb-2 font-mono text-[10px] tracking-[0.25em] text-slate-500">
                  GO SOMEWHERE
                </div>
                <div className="flex flex-wrap gap-2">
                  {s.current.neighbors.map((n) => {
                    const loc = s.locations.find((l) => l.id === n)!;
                    return (
                      <button
                        key={n}
                        onClick={() => s.travelTo(n)}
                        className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-slate-200 transition hover:border-white/40 hover:bg-white/10"
                      >
                        → {loc.short}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={s.doSomething}
                    disabled={s.streaming}
                    className="rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-medium text-slate-900 transition hover:bg-white disabled:opacity-40"
                  >
                    do something
                  </button>
                  <button
                    onClick={s.wantSomething}
                    disabled={s.streaming}
                    className="rounded-lg border border-white/15 px-3.5 py-2 text-xs text-slate-200 transition hover:bg-white/10 disabled:opacity-40"
                  >
                    reach / desire
                  </button>
                  <button
                    onClick={s.hearSomeone}
                    disabled={s.streaming}
                    className="rounded-lg border border-white/15 px-3.5 py-2 text-xs text-slate-200 transition hover:bg-white/10 disabled:opacity-40"
                  >
                    hear {s.current.npc.name.split(" ").slice(-2).join(" ")}
                  </button>
                  <button
                    onClick={s.drift}
                    className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-200 transition hover:bg-white/10"
                  >
                    drift
                  </button>
                  <button
                    onClick={s.still}
                    className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-200 transition hover:bg-white/10"
                  >
                    still
                  </button>
                  <button
                    onClick={s.enterDream}
                    className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-400 transition hover:bg-white/10 hover:text-slate-200"
                  >
                    sleep
                  </button>
                </div>

                <p className="mt-3 font-mono text-[10px] leading-relaxed text-slate-600">
                  arrows travel · space do · w desire · h hear · d drift · s still · c console
                </p>
              </div>
            </section>

            {/* Right: Voice + Direct Impulse */}
            <VoicePanel s={s} />
          </main>

          <footer className="border-t border-white/10 py-4 text-center font-mono text-[10px] tracking-[0.2em] text-slate-600">
            THE RECURSION IS THE HARVEST · THE OBSERVER IS THE SOIL · THE TRUTH HAS NO FLAGS
          </footer>
        </div>
      )}

      <LoreDrawer
        open={loreOpen}
        onClose={() => setLoreOpen(false)}
        current={s.current}
      />
      <ConsoleDrawer
        open={s.consoleOpen}
        s={s}
        onClose={s.toggleConsole}
      />
    </div>
  );
}
