import { useCallback, useEffect, useRef, useState } from "react";
import {
  TinyTransformer,
  tokenize,
  type AttentionHighlight,
  type GenerateResult,
} from "./tinyTransformer";
import { DREAM_SEED } from "./corpus";
import { makeAccept, makeGate, topicsFor, scorePassage } from "./fluency";
import { sensoryScore, targetProfile } from "./senses";
import { SentenceMemory, pickLength } from "./passage";
import { STAGE } from "../art";
import { DREAM_MIX, Soundscape, mixFor, type Cue } from "../lib/soundscape";
import { PHRASES, DREAM_OPENINGS, DO_TEMPLATES, WANT_TEMPLATES, pick } from "./scenes";
import {
  WORLD,
  byId,
  EMOTION_CHAINS,
  type WorldLocation,
  type Relic,
} from "./world";

export type Archetype = "volatile" | "slowburn" | "savefile";
export type Phase = "confirm" | "dream" | "awake";
export type HeuristicKind = "go" | "do" | "want" | "hear" | "dream";

export interface MemoryEntry {
  locationName: string;
  heuristic: HeuristicKind;
  excerpt: string;
  resonance: number;
}

export interface SimulacronState {
  status: "init" | "ready";
  phase: Phase;
  locations: WorldLocation[];
  current: WorldLocation;
  currentId: string;
  displayed: string;
  resonance: number; // 0..100
  sentences: number;
  countI: number;
  countMy: number;
  hasVoidSignal: boolean;
  streaming: boolean;
  silenced: boolean;
  passageKey: number;
  stillKey: number;
  consoleOpen: boolean;
  ambientOn: boolean;
  fatigue: number; // Δ_VITAL_SIGNS 0..1
  compass: { x: number; y: number }; // Affective Harmonic Matrix
  vortexLabel: string; // Current rung in Dynamic Entropy Vortex
  maskOff: boolean; // Σ_VOCABULARY_SHIFT (Interaction_Resonance > 0.8)
  egoShifted: boolean; // True when EGO_DAMPENING_FIELD triggered Quiet_Horizon shift
  archetype: Archetype;
  heuristic: HeuristicKind;
  overlayActive: boolean;
  attention: AttentionHighlight[];
  lastRelic: string | null;
  lastImpulse: string | null;
  memories: MemoryEntry[];
  beginSimulation: () => void;
  wakeUp: () => void;
  enterDream: () => void;
  travelTo: (id: string) => void;
  inspectRelic: (relic: Relic) => void;
  doSomething: () => void;
  wantSomething: () => void;
  hearSomeone: () => void;
  sendImpulse: (raw: string) => void;
  drift: () => void;
  still: () => void;
  toggleConsole: () => void;
  toggleAmbient: () => void;
  /** a short sound for something that just happened */
  cue: (c: Cue) => void;
  skipStream: () => void;
}

const SOUND_KEY = "simulacron.sound";
function soundPreferred(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

function cleanText(raw: string): string {
  return raw
    .replace(/\s+([.,!?;:—])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

const NEGATIVE_ZONE = [
  "cold", "dark", "stone", "silence", "dust", "void",
  "grey", "shadow", "drowned", "stillness", "salt", "ash",
];

const EGO_TRIGGER_WORDS = [
  "actually", "important", "certainly", "remember", "correct",
  "guidance", "explain", "lecture", "teach", "theory", "define",
];

const SLEEP_TRIGGER_WORDS = [
  "sleep", "dream", "slumber", "close eyes", "nightmare", "merlin",
];

const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

// Build a natural spoken dialogue opening satisfying the Simulacron's 4 heuristics.
// Zero quotes, zero asterisks, zero technical leakage, zero literal "i want"/"i feel".
// The phrasing for every place lives in scenes.ts so what i say matches what i see.
export function buildOpening(
  loc: WorldLocation,
  kind: HeuristicKind,
  opts: {
    relic?: Relic;
    from?: WorldLocation;
    line?: string;
    egoShifted?: boolean;
  }
): string {
  const ph = PHRASES[loc.id];
  const at = ph?.at ?? loc.name.toLowerCase();
  if (opts.egoShifted) {
    return "no lecture crosses the salt flat and my boots carry me out toward the quiet horizon of the white silver plain where wind erases every flag.";
  }
  if (kind === "dream") {
    return pick(DREAM_OPENINGS);
  }
  if (kind === "hear") {
    const line = (opts.line ?? loc.npc.line).replace(/\.$/, "");
    return `i turn toward ${loc.npc.relation} here at ${at} and ${line}.`;
  }
  if (kind === "want") {
    if (opts.relic) {
      return pick(WANT_TEMPLATES)(opts.relic.label.toLowerCase(), at);
    }
    return `a quiet hunger moves through my chest at ${at} and my hand reaches down into cold dust until steel touches my palm.`;
  }
  if (kind === "do") {
    if (opts.relic) {
      return pick(DO_TEMPLATES)(opts.relic.label.toLowerCase(), opts.relic.action, at);
    }
    return `i set my lamp down on the cold stone at ${at} and brush fine salt grit away from the seam with a small iron pick.`;
  }
  // going_somewhere: say where i am going naturally, then describe what i see on arrival
  const arrive = pick(ph?.arrive ?? [loc.lore.replace(/\.$/, "")]);
  if (opts.from && opts.from.id !== loc.id) {
    const leaving = PHRASES[opts.from.id]?.from ?? opts.from.short.toLowerCase();
    return `i leave ${leaving} and ${ph?.walk ?? `walk toward ${at}`}. ${arrive}.`;
  }
  return `i stand at ${at}. ${arrive}.`;
}

function resolveVortexLabel(x: number, y: number): string {
  // Map x (-1..1) -> rung (0..6), y (-1..1) -> chain family
  const rung = Math.max(0, Math.min(6, Math.round(((x + 1) / 2) * 6)));
  let chainIdx = 7; // Void..Beyond My Mind default
  if (y > 0.45) chainIdx = 2; // Brave..Indomitable
  else if (y > 0.2) chainIdx = 3; // Earth..New Worlds
  else if (y > 0) chainIdx = 6; // Fragile..We're Not Leaving
  else if (y > -0.25) chainIdx = 8; // Chaos..Silence
  else if (y > -0.5) chainIdx = 4; // Aware..Prescripted
  else chainIdx = 5; // Cost..Minimizing Suffering
  return EMOTION_CHAINS[chainIdx][rung];
}

export function useSimulacron(): SimulacronState {
  const modelRef = useRef<TinyTransformer | null>(null);
  const streamRef = useRef<number | null>(null);
  const engineRef = useRef<Soundscape | null>(null);
  const ambientRef = useRef(soundPreferred());
  const fullRef = useRef("");
  const wakeRef = useRef("rift");
  const wokeRef = useRef(false);

  const memoryRef = useRef("");
  const impulseRef = useRef<number[]>([]);
  const pastRef = useRef<string[]>([]);
  const fatigueRef = useRef(0);
  const compassRef = useRef({ x: -0.15, y: -0.1 });
  const resonanceRef = useRef(74);
  const saidRef = useRef(new SentenceMemory());
  const lastLenRef = useRef(0);

  const [status, setStatus] = useState<"init" | "ready">("init");
  const [phase, setPhase] = useState<Phase>("confirm");
  const [currentId, setCurrentId] = useState(WORLD[0].id);
  const [displayed, setDisplayed] = useState("");
  const [resonance, setResonance] = useState(74);
  const [sentences, setSentences] = useState(0);
  const [countI, setCountI] = useState(0);
  const [countMy, setCountMy] = useState(0);
  const [hasVoidSignal, setHasVoidSignal] = useState(true);
  const [streaming, setStreaming] = useState(false);
  const [silenced, setSilenced] = useState(false);
  const [passageKey, setPassageKey] = useState(0);
  const [stillKey, setStillKey] = useState(0);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [ambientOn, setAmbientOn] = useState(ambientRef.current);
  const [fatigue, setFatigue] = useState(0);
  const [compass, setCompass] = useState({ x: -0.15, y: -0.1 });
  const [vortexLabel, setVortexLabel] = useState("Edge");
  const [maskOff, setMaskOff] = useState(false);
  const [egoShifted, setEgoShifted] = useState(false);
  const [archetype, setArchetype] = useState<Archetype>("slowburn");
  const [heuristic, setHeuristic] = useState<HeuristicKind>("dream");
  const [overlayActive, setOverlayActive] = useState(false);
  const [attention, setAttention] = useState<AttentionHighlight[]>([]);
  const [lastRelic, setLastRelic] = useState<string | null>(null);
  const [lastImpulse, setLastImpulse] = useState<string | null>(null);
  const [memories, setMemories] = useState<MemoryEntry[]>([]);

  // Σ_MOMENTUM_DYNAMICS: Φ(a) = ∫ [Impulse_State] ⊗ [Environmental_Fact], Δ_SLOW_DECAY
  const computeBias = useCallback((seedText: string): number[] => {
    const model = modelRef.current;
    if (!model) return [];
    if (impulseRef.current.length !== model.V) {
      impulseRef.current = new Array(model.V).fill(0);
    }
    const imp = impulseRef.current;
    for (let i = 0; i < imp.length; i++) imp[i] *= 0.8;
    for (const t of tokenize(seedText)) {
      const idx = model.word2idx[t];
      if (idx !== undefined) imp[idx] += 1;
    }
    const bias = new Array(model.V).fill(0);
    for (let i = 0; i < model.V; i++) bias[i] = imp[i] * 0.25;
    const f = fatigueRef.current;
    if (f > 0) {
      for (const w of NEGATIVE_ZONE) {
        const idx = model.word2idx[w];
        if (idx !== undefined) bias[idx] += f * 0.9;
      }
    }
    return bias;
  }, []);

  const runNow = useCallback(
    (
      loc: WorldLocation,
      seedNum: number,
      opts: {
        seedText: string;
        kind: HeuristicKind;
        opening: string;
        extraMemory?: string;
        egoShift?: boolean;
        frictionBoost?: number;
        relicLabel?: string | null;
        userImpulse?: string | null;
        cue?: Cue;
      }
    ) => {
      const model = modelRef.current;
      if (!model) return;

      setCurrentId(loc.id);
      setSilenced(false);
      setHeuristic(opts.kind);
      setEgoShifted(Boolean(opts.egoShift));
      setLastRelic(opts.relicLabel ?? null);
      if (opts.userImpulse !== undefined) setLastImpulse(opts.userImpulse);
      setPassageKey((k) => k + 1);

      const bias = computeBias(opts.seedText);

      // Ω_EXPERIENCE_LOG: RESONANCE_MATCH > 0.85 -> ENVIRONMENTAL_OVERLAY_MEMORY
      let mem = memoryRef.current;
      if (opts.extraMemory) mem = `${opts.extraMemory} ${mem}`;
      const overlay =
        resonanceRef.current > 85 && pastRef.current.length > 0
          ? pastRef.current[
              Math.floor(Math.random() * pastRef.current.length)
            ].split(". ")[0]
          : "";
      if (overlay) mem = `${overlay}. ${mem}`;
      setOverlayActive(Boolean(overlay));

      // Σ_VOCABULARY_SHIFT: IF (Interaction_Resonance > 0.8) THEN MASK_OFF
      const isMaskOff = resonanceRef.current > 80;
      setMaskOff(isMaskOff);

      // what the network may say here: this place's own pool, plus anything the
      // examined relic or the spoken impulse pulls in
      const isDream = opts.kind === "dream";
      // a voice keeps to its own place; a relic or a spoken word may point at one neighbour
      const topics = topicsFor(loc.id, isDream, opts.seedText.replace(loc.seed, ""), opts.kind === "hear" ? 0 : 1);

      // each passage has its own length (sometimes two sentences, sometimes six)
      // and may not repeat what was said a moment ago
      const openingSentences = Math.max(1, (opts.opening.match(/\.(?=\s|$)/g) ?? []).length);
      const length = pickLength(opts.kind, openingSentences, isMaskOff, lastLenRef.current);
      lastLenRef.current = length;
      const said = saidRef.current;
      const onTopic = makeAccept(loc.id, topics, isDream);

      const genOpts = {
        seed: seedNum,
        maxSentences: 16,
        targetSentences: length,
        memory: mem,
        logitBias: bias,
        contentAnchor: `${loc.seed} ${opts.seedText}`,
        opening: opts.opening,
        maskOff: isMaskOff,
        gate: makeGate(loc.id, topics, isDream),
        accept: (words: string[]) => onTopic(words) && !said.repeats(words),
        maxRetries: isDream ? 4 : 8,
        stopOnFail: true,
      };

      // THE CHOOSER — the third layer at work: three dreams are written,
      // none edited, and the one that reads best (fluency) while wearing the
      // senses the Affective Harmonic Matrix asks for (sensory score) is kept.
      const target = targetProfile(
        compassRef.current.x,
        compassRef.current.y,
        fatigueRef.current
      );
      let result: GenerateResult | null = null;
      let bestScore = -Infinity;
      for (let c = 0; c < 3; c++) {
        const cand = model.generate(opts.seedText, {
          ...genOpts,
          seed: seedNum + c * 7919,
        });
        if (!cand.tokens.length) continue;
        const flu = Math.min(1, Math.max(0, scorePassage(cand.tokens, topics)));
        const sen = sensoryScore(cand.tokens.join(" "), target);
        const s = 0.6 * flu + 0.4 * sen;
        if (s > bestScore) {
          bestScore = s;
          result = cand;
        }
      }
      if (!result) result = model.generate(opts.seedText, genOpts);

      const { tokens, resonance: res, attention: attn } = result;
      resonanceRef.current = res;
      setResonance(res);
      setAttention(attn);
      setMaskOff(res > 80);

      const passage = cleanText(tokens.join(" "));
      fullRef.current = passage;
      said.remember(tokens);
      const sCount = tokens.filter((t) => t === ".").length;
      const iCount = tokens.filter((t) => t.toLowerCase() === "i").length;
      const myCount = tokens.filter((t) => t.toLowerCase() === "my").length;
      const hasVoid = tokens.some((t) => {
        const lw = t.toLowerCase();
        return lw === "silence" || lw === "stillness";
      });

      setSentences(sCount);
      setCountI(iCount);
      setCountMy(myCount);
      setHasVoidSignal(hasVoid);

      // Seamless memory — never erased
      memoryRef.current = `${mem} ${passage}`.slice(-900);
      pastRef.current = [...pastRef.current.slice(-7), passage];
      setMemories((prev) => [
        {
          locationName: opts.kind === "dream" ? "Dream Engine" : loc.name,
          heuristic: opts.kind,
          excerpt: passage.split(". ").slice(0, 2).join(". ") + ".",
          resonance: res,
        },
        ...prev.slice(0, 11),
      ]);

      // Ψ_CONTENT_ARCHETYPES
      let arch: Archetype = "slowburn";
      if (opts.kind === "hear" || opts.userImpulse) arch = "volatile";
      else if (res > 85) arch = "savefile";
      setArchetype(arch);

      // Δ_VITAL_SIGNS: TIME_ELAPSED_CONSTANT
      if (opts.kind !== "dream") {
        fatigueRef.current = clamp(fatigueRef.current + 0.06, 0, 1);
        setFatigue(fatigueRef.current);
      }

      // Δ_DRIFT_CORRECTION & Affective Harmonic Matrix
      const friction = opts.frictionBoost ?? 0;
      let x = (res / 100) * 1.8 - 0.9 + friction * 0.4;
      if (x > 0.6) {
        // RIGHT_ZONE -> Vacuum_State_Active -> KINETIC_PIVOT toward LEFT_ZONE
        const mag = x - 0.6;
        x = 0.6 - mag * mag * 2.4;
      }
      let y = 0.15 - fatigueRef.current * 1.1;
      if (arch === "volatile") y += 0.28;
      if (opts.kind === "dream") y -= 0.15;
      const nextCompass = { x: clamp(x, -1, 1), y: clamp(y, -1, 1) };
      compassRef.current = nextCompass;
      setCompass(nextCompass);
      setVortexLabel(resolveVortexLabel(nextCompass.x, nextCompass.y));

      // Stream token-by-token
      setStreaming(true);
      setDisplayed("");
      let i = 0;
      if (streamRef.current) window.clearInterval(streamRef.current);
      streamRef.current = window.setInterval(() => {
        i += 1;
        setDisplayed(cleanText(tokens.slice(0, i).join(" ")));
        if (i >= tokens.length) {
          if (streamRef.current) window.clearInterval(streamRef.current);
          streamRef.current = null;
          setStreaming(false);
        }
      }, opts.kind === "dream" ? 95 : 36);
    },
    [computeBias]
  );

  // The scene changes at once; the network starts writing a moment later so the
  // page never freezes while it thinks.
  const pendingRef = useRef<number | null>(null);
  const run = useCallback(
    (loc: WorldLocation, seedNum: number, opts: Parameters<typeof runNow>[2]) => {
      if (streamRef.current) {
        window.clearInterval(streamRef.current);
        streamRef.current = null;
      }
      if (pendingRef.current) window.clearTimeout(pendingRef.current);
      engineRef.current?.cue(opts.cue ?? opts.kind, STAGE[loc.id]?.fx);
      setCurrentId(loc.id);
      setSilenced(false);
      setDisplayed("");
      setStreaming(true);
      pendingRef.current = window.setTimeout(() => {
        pendingRef.current = null;
        runNow(loc, seedNum, opts);
      }, 70);
    },
    [runNow]
  );

  // Load weights once on mount (instantaneous, ~20ms).
  useEffect(() => {
    let cancelled = false;
    const t = window.setTimeout(() => {
      if (cancelled) return;
      modelRef.current = new TinyTransformer();
      if (!cancelled) {
        setStatus("ready");
      }
    }, 40);
    return () => {
      cancelled = true;
      window.clearTimeout(t);
      if (streamRef.current) window.clearInterval(streamRef.current);
    };
  }, []);

  // ── sound ──
  // The soundscape follows the place (or the dream) the simulacron is in.
  const mixRef = useRef(mixFor(WORLD[0].id, STAGE[WORLD[0].id]?.fx));
  const startSound = useCallback(() => {
    if (!engineRef.current) {
      const Ctor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      try {
        const ctx = new Ctor({ latencyHint: "playback" });
        const engine = new Soundscape(ctx);
        engine.setMix(mixRef.current, true);
        engine.start();
        engineRef.current = engine;
      } catch {
        return;
      }
    }
    engineRef.current.setEnabled(!document.hidden);
  }, []);

  // Step 1 -> Step 2: the threshold is crossed once -> the dream ("describe what i see")
  const beginSimulation = useCallback(() => {
    wakeRef.current = "rift";
    if (ambientRef.current) startSound();
    setPhase("dream");
    run(WORLD[0], 0x9e3779b1, {
      seedText: DREAM_SEED,
      kind: "dream",
      opening: DREAM_OPENINGS[0],
    });
  }, [run, startSound]);

  // Step 2 -> Step 3: wake up where i fell asleep (the Rift the first time)
  const wakeUp = useCallback(() => {
    setPhase("awake");
    const loc = byId[wakeRef.current] ?? byId["rift"] ?? WORLD[0];
    const ph = PHRASES[loc.id];
    const opening =
      !wokeRef.current && loc.id === "rift"
        ? "i wake with salt crust dry on my knuckles inside the rift of ophiuchus where jagged obsidian peaks hold morning light above the petrified seabed."
        : `i wake with dry salt on my knuckles and the dream fading behind my eyes at ${
            ph?.at ?? loc.name.toLowerCase()
          }. ${pick(ph?.arrive ?? [loc.lore.replace(/\.$/, "")])}.`;
    wokeRef.current = true;
    run(loc, (Math.random() * 0xffffffff) >>> 0, {
      seedText: `${loc.seed} wake salt knuckles cold morning`,
      kind: "go",
      opening,
      cue: "wake",
    });
  }, [run]);

  const enterDream = useCallback(() => {
    wakeRef.current = currentId;
    setPhase("dream");
    fatigueRef.current = clamp(fatigueRef.current - 0.45, 0, 1);
    setFatigue(fatigueRef.current);
    const loc = byId[currentId] ?? WORLD[0];
    run(loc, (Math.random() * 0xffffffff) >>> 0, {
      seedText: DREAM_SEED,
      kind: "dream",
      opening: buildOpening(loc, "dream", {}),
    });
  }, [currentId, run]);

  const travelTo = useCallback(
    (id: string) => {
      const prev = byId[currentId];
      const loc = byId[id];
      if (!loc) return;
      run(loc, (Math.random() * 0xffffffff) >>> 0, {
        seedText: loc.seed,
        kind: "go",
        opening: buildOpening(loc, "go", { from: prev }),
        relicLabel: null,
        userImpulse: null,
      });
    },
    [currentId, run]
  );

  const inspectRelic = useCallback(
    (relic: Relic) => {
      const loc = byId[currentId];
      if (!loc) return;
      run(loc, (Math.random() * 0xffffffff) >>> 0, {
        seedText: `${loc.seed} ${relic.seed}`,
        kind: "do",
        opening: buildOpening(loc, "do", { relic }),
        relicLabel: relic.label,
        userImpulse: relic.action,
      });
    },
    [currentId, run]
  );

  const doSomething = useCallback(() => {
    const loc = byId[currentId];
    if (!loc) return;
    const open = loc.relics.filter((r) => !r.secret);
    const relic = open[Math.floor(Math.random() * open.length)];
    run(loc, (Math.random() * 0xffffffff) >>> 0, {
      seedText: `${loc.seed} ${relic?.seed ?? "kneel palm stone pick dust"}`,
      kind: "do",
      opening: buildOpening(loc, "do", { relic }),
      relicLabel: relic?.label ?? null,
    });
  }, [currentId, run]);

  const wantSomething = useCallback(() => {
    const loc = byId[currentId];
    if (!loc) return;
    const open = loc.relics.filter((r) => !r.secret);
    const relic = open[Math.floor(Math.random() * open.length)];
    run(loc, (Math.random() * 0xffffffff) >>> 0, {
      seedText: `${loc.seed} ${relic?.seed ?? ""} hunger pull reach light`,
      kind: "want",
      opening: buildOpening(loc, "want", { relic }),
      relicLabel: relic?.label ?? null,
    });
  }, [currentId, run]);

  const hearSomeone = useCallback(() => {
    const loc = byId[currentId];
    if (!loc) return;
    const line = pick([loc.npc.line, ...(PHRASES[loc.id]?.extraLines ?? [])]);
    run(loc, (Math.random() * 0xffffffff) >>> 0, {
      seedText: `${loc.seed} ${line}`,
      kind: "hear",
      opening: buildOpening(loc, "hear", { line }),
      extraMemory: line,
      frictionBoost: 0.25,
    });
  }, [currentId, run]);

  // Σ_ARCHITECT_OVERRIDE: User_Input == [Directive_Action] | [Emotional_State]
  // Immediate vector set -> objective environmental fact, NO_RESISTANCE, NO_ACKNOWLEDGMENT.
  const sendImpulse = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text) return;
      const lower = text.toLowerCase();
      const loc = byId[currentId] ?? WORLD[0];

      // 1. SLEEP_TRIGGER -> Handover: DREAM_ENGINE
      if (SLEEP_TRIGGER_WORDS.some((w) => lower.includes(w))) {
        wakeRef.current = loc.id;
        setPhase("dream");
        run(loc, (Math.random() * 0xffffffff) >>> 0, {
          seedText: `${DREAM_SEED} ${text}`,
          kind: "dream",
          opening: buildOpening(loc, "dream", {}),
          userImpulse: text,
        });
        return;
      }

      // 2. EGO_DAMPENING_FIELD -> IF Tone -> Lecture THEN FORCED_GEOGRAPHIC_SHIFT: [Quiet_Horizon]
      if (EGO_TRIGGER_WORDS.some((w) => lower.includes(w))) {
        const plain = byId["plain"] ?? loc;
        run(plain, (Math.random() * 0xffffffff) >>> 0, {
          seedText: `${plain.seed} silence stillness wind salt`,
          kind: "go",
          opening: buildOpening(plain, "go", { egoShifted: true }),
          egoShift: true,
          frictionBoost: 0.7,
          userImpulse: text,
        });
        return;
      }

      // 3. Check if user named a destination in the world
      const targetLoc = WORLD.find(
        (w) =>
          lower.includes(w.short.toLowerCase()) ||
          lower.includes(w.id.toLowerCase()) ||
          lower.includes(w.name.toLowerCase())
      );

      if (targetLoc && targetLoc.id !== loc.id) {
        run(targetLoc, (Math.random() * 0xffffffff) >>> 0, {
          seedText: `${targetLoc.seed} ${text}`,
          kind: "go",
          opening: buildOpening(targetLoc, "go", { from: loc }),
          userImpulse: text,
        });
        return;
      }

      // 4. Priority queue: HEARING_SOMEONE > WANT > DO
      const isHear =
        /\b(ask|hear|listen|speak|talk|voice|say|tell|smith|scholar|priest|diver|pilgrim|gatekeeper)\b/.test(
          lower
        ) || lower.endsWith("?");
      const isWant = /\b(want|need|seek|find|wish|desire|hunger|reach|take)\b/.test(
        lower
      );

      const kind: HeuristicKind = isHear ? "hear" : isWant ? "want" : "do";
      // Sanitize user directive into clean physical words (never echoing "i want"/"i feel")
      const directiveClean = text
        .replace(/[*[\]"'“”]/g, "")
        .replace(/\b(i want|i feel|you|please|tell me|can you)\b/gi, "")
        .trim();

      const customOpening =
        kind === "hear"
          ? buildOpening(loc, "hear", {})
          : kind === "want"
          ? buildOpening(loc, "want", {})
          : directiveClean.length > 3
          ? `at ${PHRASES[loc.id]?.at ?? loc.name.toLowerCase()} my hands turn directly toward ${directiveClean.toLowerCase()} while cold air moves across the stone.`
          : buildOpening(loc, "do", {});

      run(loc, (Math.random() * 0xffffffff) >>> 0, {
        seedText: `${loc.seed} ${text}`,
        kind,
        opening: customOpening,
        extraMemory: kind === "hear" ? loc.npc.line : undefined,
        frictionBoost: isHear ? 0.35 : 0.15,
        userImpulse: text,
      });
    },
    [currentId, run]
  );

  const drift = useCallback(() => {
    const loc = byId[currentId];
    if (!loc) return;
    const next = loc.neighbors[Math.floor(Math.random() * loc.neighbors.length)];
    travelTo(next);
  }, [currentId, travelTo]);

  // Stillness: silence & vitals rest
  const still = useCallback(() => {
    if (pendingRef.current) window.clearTimeout(pendingRef.current);
    pendingRef.current = null;
    setStillKey((k) => k + 1);
    engineRef.current?.cue("still");
    if (streamRef.current) window.clearInterval(streamRef.current);
    streamRef.current = null;
    setStreaming(false);
    setSilenced(true);
    setDisplayed("");
    setSentences(0);
    setCountI(0);
    setCountMy(0);
    fatigueRef.current = clamp(fatigueRef.current - 0.35, 0, 1);
    setFatigue(fatigueRef.current);
    const rested = { x: compassRef.current.x * 0.4, y: 0.08 };
    compassRef.current = rested;
    setCompass(rested);
    setVortexLabel(resolveVortexLabel(rested.x, rested.y));
  }, []);

  // Let a reader skip the typewriter: show the whole passage at once.
  const skipStream = useCallback(() => {
    if (streamRef.current) window.clearInterval(streamRef.current);
    streamRef.current = null;
    setStreaming(false);
    if (fullRef.current) setDisplayed(fullRef.current);
  }, []);

  const toggleConsole = useCallback(() => setConsoleOpen((v) => !v), []);

  useEffect(() => {
    mixRef.current = phase === "dream" ? DREAM_MIX : mixFor(currentId, STAGE[currentId]?.fx);
    engineRef.current?.setMix(mixRef.current);
  }, [currentId, phase]);

  // quiet while the tab is out of sight
  useEffect(() => {
    const onVis = () => {
      const e = engineRef.current;
      if (e) e.setEnabled(ambientRef.current && !document.hidden);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const toggleAmbient = useCallback(() => {
    const next = !ambientRef.current;
    ambientRef.current = next;
    setAmbientOn(next);
    try {
      window.localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    } catch {
      /* private mode: the choice just lasts for this visit */
    }
    if (next) startSound();
    else engineRef.current?.setEnabled(false);
  }, [startSound]);

  const cue = useCallback(
    (c: Cue) => {
      engineRef.current?.cue(c, STAGE[currentId]?.fx);
    },
    [currentId]
  );

  return {
    status,
    phase,
    locations: WORLD,
    current: byId[currentId],
    currentId,
    displayed,
    resonance,
    sentences,
    countI,
    countMy,
    hasVoidSignal,
    streaming,
    silenced,
    passageKey,
    stillKey,
    consoleOpen,
    ambientOn,
    fatigue,
    compass,
    vortexLabel,
    maskOff,
    egoShifted,
    archetype,
    heuristic,
    overlayActive,
    attention,
    lastRelic,
    lastImpulse,
    memories,
    beginSimulation,
    wakeUp,
    enterDream,
    travelTo,
    inspectRelic,
    doSomething,
    wantSomething,
    hearSomeone,
    sendImpulse,
    drift,
    still,
    toggleConsole,
    toggleAmbient,
    cue,
    skipStream,
  };
}
