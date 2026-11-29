// ═══════════════════════════════════════════════════════════════════════════
//  THE SENSORY LAYER — the third level: mood as the body wears it.
//
//  A word points to a sense; the sentence wears the mood, locally. "Cold"
//  points at touch — whether it bites or braces is the sentence's logic, not
//  the word's. Nothing here ever writes text (EXPERIENCE_OVER_LABEL): it only
//  measures, so the chooser can keep the passage whose senses match the
//  Affective Harmonic Matrix the engine is already drifting through.
//
//  The lexicon grows alongside src/simulacron/styles/*.md — one file, more
//  pointers; no weights, no knobs.
// ═══════════════════════════════════════════════════════════════════════════

import { tokenize } from "./neural";

export type Channel = "touch" | "sight" | "sound" | "smell" | "taste" | "breath";

export const CHANNELS: Channel[] = ["touch", "sight", "sound", "smell", "taste", "breath"];

/** word → [channel, pointer strength]. Verbs carry the strongest color. */
type Lex = Record<string, [Channel, number]>;

const LEX: Lex = {
  // ── sight: the eye's verbs and what it is given ──
  see: ["sight", 1.5], sees: ["sight", 1.5], saw: ["sight", 1.5],
  watch: ["sight", 1.5], watches: ["sight", 1.5], watching: ["sight", 1.5],
  stare: ["sight", 1.5], stares: ["sight", 1.5], gaze: ["sight", 1.5],
  gazes: ["sight", 1.5], glance: ["sight", 1.5], glances: ["sight", 1.5],
  look: ["sight", 1.5], looks: ["sight", 1.5], looking: ["sight", 1.5],
  catch: ["sight", 1.4], catches: ["sight", 1.4], catching: ["sight", 1.4],
  glimpse: ["sight", 1.4], beholds: ["sight", 1.5], regard: ["sight", 1.4],
  light: ["sight", 1.0], lights: ["sight", 1.0], glow: ["sight", 1.2],
  glows: ["sight", 1.2], glowing: ["sight", 1.2], gleam: ["sight", 1.2],
  gleams: ["sight", 1.2], shimmer: ["sight", 1.2], shimmers: ["sight", 1.2],
  flash: ["sight", 1.2], flashes: ["sight", 1.2], flicker: ["sight", 1.2],
  flickers: ["sight", 1.2], glitter: ["sight", 1.1], glitters: ["sight", 1.1],
  shine: ["sight", 1.2], shines: ["sight", 1.2], blaze: ["sight", 1.2],
  bright: ["sight", 0.9], pale: ["sight", 0.9], dim: ["sight", 0.9],
  dark: ["sight", 0.9], darkness: ["sight", 1.0], shadow: ["sight", 1.0],
  shadows: ["sight", 1.0], silhouette: ["sight", 1.1], grey: ["sight", 0.8],
  violet: ["sight", 0.8], crimson: ["sight", 0.8], bronze: ["sight", 0.8],
  silver: ["sight", 0.8], golden: ["sight", 0.8], gold: ["sight", 0.8],
  red: ["sight", 0.8], white: ["sight", 0.8], black: ["sight", 0.8],
  green: ["sight", 0.8], emerald: ["sight", 0.8], amber: ["sight", 0.8],
  eye: ["sight", 1.1], eyes: ["sight", 1.1], sight: ["sight", 1.2],
  vision: ["sight", 1.2], sky: ["sight", 0.9], sun: ["sight", 0.9],
  moon: ["sight", 0.9], star: ["sight", 0.9], stars: ["sight", 0.9],
  dawn: ["sight", 0.9], dusk: ["sight", 0.9], horizon: ["sight", 1.0],
  lantern: ["sight", 1.0], lamp: ["sight", 1.0], flame: ["sight", 1.1],
  window: ["sight", 0.9], mirror: ["sight", 1.1], color: ["sight", 0.9],

  // ── touch: the skin's verbs, and what the hands are given ──
  cold: ["touch", 1.3], chill: ["touch", 1.2], frost: ["touch", 1.2],
  ice: ["touch", 1.1], icy: ["touch", 1.1], freeze: ["touch", 1.2],
  freezes: ["touch", 1.2], frozen: ["touch", 1.1], hot: ["touch", 1.2],
  warm: ["touch", 1.2], heat: ["touch", 1.1], warmth: ["touch", 1.1],
  press: ["touch", 1.4], presses: ["touch", 1.4], pressing: ["touch", 1.4],
  grip: ["touch", 1.4], grips: ["touch", 1.4], gripping: ["touch", 1.4],
  tighten: ["touch", 1.4], tightens: ["touch", 1.4], trace: ["touch", 1.4],
  traces: ["touch", 1.4], touch: ["touch", 1.5], touches: ["touch", 1.5],
  touching: ["touch", 1.5], feel: ["touch", 1.5], feels: ["touch", 1.5],
  felt: ["touch", 1.5], sting: ["touch", 1.3], stings: ["touch", 1.3],
  ache: ["touch", 1.2], aches: ["touch", 1.2], throb: ["touch", 1.2],
  shiver: ["touch", 1.3], shivers: ["touch", 1.3], tremble: ["touch", 1.3],
  trembles: ["touch", 1.3], numb: ["touch", 1.2], rough: ["touch", 1.0],
  smooth: ["touch", 1.0], sharp: ["touch", 1.0], worn: ["touch", 0.9],
  hard: ["touch", 0.9], grit: ["touch", 1.1], dust: ["touch", 1.0],
  stone: ["touch", 1.0], basalt: ["touch", 1.0], salt: ["touch", 0.9],
  metal: ["touch", 1.0], iron: ["touch", 1.0], hand: ["touch", 1.1],
  hands: ["touch", 1.1], finger: ["touch", 1.2], fingers: ["touch", 1.2],
  knuckle: ["touch", 1.2], knuckles: ["touch", 1.2], skin: ["touch", 1.2],
  linen: ["touch", 0.9], wool: ["touch", 0.9], leather: ["touch", 0.9],
  velvet: ["touch", 0.9], scrape: ["touch", 1.3], scrapes: ["touch", 1.3],
  brush: ["touch", 1.3], brushes: ["touch", 1.3], tap: ["touch", 1.2],
  knock: ["touch", 1.2], heavy: ["touch", 1.0], wet: ["touch", 1.0],
  dry: ["touch", 1.0], damp: ["touch", 1.0], rime: ["touch", 1.1],

  // ── sound: the ear's verbs, including the sounds that are absences ──
  hear: ["sound", 1.5], hears: ["sound", 1.5], heard: ["sound", 1.5],
  listen: ["sound", 1.5], listens: ["sound", 1.5], listening: ["sound", 1.5],
  whisper: ["sound", 1.4], whispers: ["sound", 1.4], whispering: ["sound", 1.4],
  murmur: ["sound", 1.4], mutter: ["sound", 1.3], mutters: ["sound", 1.3],
  muttering: ["sound", 1.3], shout: ["sound", 1.4], shouts: ["sound", 1.4],
  call: ["sound", 1.3], calls: ["sound", 1.3], cry: ["sound", 1.3],
  ring: ["sound", 1.3], rings: ["sound", 1.3], hum: ["sound", 1.3],
  hums: ["sound", 1.3], humming: ["sound", 1.3], drone: ["sound", 1.2],
  crackle: ["sound", 1.3], crackles: ["sound", 1.3], clink: ["sound", 1.3],
  clinking: ["sound", 1.3], chime: ["sound", 1.3], chimes: ["sound", 1.3],
  silence: ["sound", 1.4], quiet: ["sound", 1.3], stillness: ["sound", 1.4],
  loud: ["sound", 1.1], voice: ["sound", 1.2], voices: ["sound", 1.2],
  sound: ["sound", 1.3], noise: ["sound", 1.2], echo: ["sound", 1.2],
  echoes: ["sound", 1.2], rumble: ["sound", 1.3], rumbles: ["sound", 1.3],
  roar: ["sound", 1.3], roars: ["sound", 1.3], thunder: ["sound", 1.3],
  bell: ["sound", 1.2], bells: ["sound", 1.2], creak: ["sound", 1.3],
  creaks: ["sound", 1.3], clang: ["sound", 1.3], hummed: ["sound", 1.3],

  // ── smell: the nose knows first ──
  smell: ["smell", 1.5], smells: ["smell", 1.5], smelling: ["smell", 1.5],
  scent: ["smell", 1.3], scents: ["smell", 1.3], reek: ["smell", 1.3],
  reeks: ["smell", 1.3], ozone: ["smell", 1.2], smoke: ["smell", 1.2],
  musk: ["smell", 1.2], aroma: ["smell", 1.3], sage: ["smell", 1.1],
  cedar: ["smell", 1.1], peat: ["smell", 1.1], stench: ["smell", 1.3],
  musty: ["smell", 1.2], incense: ["smell", 1.2],

  // ── taste: the tongue, and the salt of the plain ──
  taste: ["taste", 1.5], tastes: ["taste", 1.5], tasting: ["taste", 1.5],
  brine: ["taste", 1.2], bitter: ["taste", 1.2], sweet: ["taste", 1.2],
  sip: ["taste", 1.4], sips: ["taste", 1.4], drink: ["taste", 1.4],
  drinks: ["taste", 1.4], drinking: ["taste", 1.4], tongue: ["taste", 1.3],
  lips: ["taste", 1.2], flavored: ["taste", 1.2],

  // ── breath: the body's own wind — lungs, air, weather on the skin ──
  breath: ["breath", 1.5], breathe: ["breath", 1.5], breathing: ["breath", 1.5],
  gasp: ["breath", 1.4], gasps: ["breath", 1.4], pant: ["breath", 1.3],
  lungs: ["breath", 1.4], chest: ["breath", 1.2], wind: ["breath", 1.1],
  air: ["breath", 1.0], breeze: ["breath", 1.1], draft: ["breath", 1.1],
  exhale: ["breath", 1.4], inhale: ["breath", 1.4], steam: ["breath", 1.1],
  vapor: ["breath", 1.1], sigh: ["breath", 1.4], sighs: ["breath", 1.4],
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export interface SensoryProfile {
  /** Normalized channel weights; all zero when the sentence wears no sense. */
  channels: Record<Channel, number>;
  /** 0..1 — how much of the sentence's length is spent wearing senses. */
  intensity: number;
  /** How many pointers fired. */
  hits: number;
}

const zeroChannels = (): Record<Channel, number> => ({
  touch: 0, sight: 0, sound: 0, smell: 0, taste: 0, breath: 0,
});

/** The mood of ONE sentence: its sensory profile, local to itself. */
export function moodOf(sentence: string): SensoryProfile {
  const words = tokenize(sentence);
  const channels = zeroChannels();
  let total = 0;
  for (const w of words) {
    const e = LEX[w];
    if (!e) continue;
    channels[e[0]] += e[1];
    total += e[1];
  }
  if (total === 0) return { channels, intensity: 0, hits: 0 };
  const hits = words.filter((w) => LEX[w]).length;
  for (const c of CHANNELS) channels[c] /= total;
  const intensity = clamp(total / Math.max(4, words.length * 0.35), 0, 1);
  return { channels, intensity, hits };
}

export interface SenseTarget {
  channels: Record<Channel, number>;
  intensity: number;
}

/**
 * The Map_of_Emotions as a target: where the Affective Harmonic Matrix wants
 * the next sentence's senses to lean. NEGATIVE/POSITIVE zone poles from the
 * Simulacron's zones; the Metabolic Feedback Loop (fatigue → negative drift)
 * arrives through y, which the engine already drives from vital signs.
 * The compass tells the chooser where to look — it never names anything.
 */
export function targetProfile(x: number, y: number, fatigue: number): SenseTarget {
  // Negative zone: touch-led (cold on the fingers), dim sight, near-silence, shallow breath.
  const NEG: Record<Channel, number> = {
    touch: 0.34, sight: 0.24, sound: 0.16, smell: 0.08, taste: 0.06, breath: 0.12,
  };
  // Positive zone: open senses — sight and sound lead, breath deep, taste awake.
  const POS: Record<Channel, number> = {
    touch: 0.14, sight: 0.30, sound: 0.26, smell: 0.10, taste: 0.10, breath: 0.10,
  };
  let t = clamp((y + 1) / 2, 0, 1);
  // Δ_VITAL_SIGNS: fatigue deepens the pull toward the negative pole.
  t *= 1 - 0.35 * clamp(fatigue, 0, 1);
  // x (drift) leans the mix toward the strong side without changing the pole.
  const strong = clamp(x, -1, 1);
  const channels = zeroChannels();
  for (const c of CHANNELS) {
    channels[c] = NEG[c] + (POS[c] - NEG[c]) * t;
  }
  // renormalize (fatigue shrink is uniform, but keep the invariant honest)
  const sum = CHANNELS.reduce((n, c) => n + channels[c], 0) || 1;
  for (const c of CHANNELS) channels[c] /= sum;
  const intensity = clamp(0.35 + 0.3 * t + 0.15 * Math.max(0, strong), 0, 1);
  return { channels, intensity };
}

function cosine(a: Record<Channel, number>, b: Record<Channel, number>): number {
  let dot = 0, na = 0, nb = 0;
  for (const c of CHANNELS) {
    dot += a[c] * b[c];
    na += a[c] * a[c];
    nb += b[c] * b[c];
  }
  if (na === 0 || nb === 0) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

/**
 * Score a whole passage against the target — sentence by sentence, because a
 * mood applies only where it is worn: the coldness belongs to the fingers of
 * that sentence. Sentences with no pointers cast no vote; variety across the
 * passage keeps every sense alive instead of three colds in a row.
 * Returns 0..1.
 */
export function sensoryScore(text: string, target: SenseTarget): number {
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim());
  let sum = 0;
  let voted = 0;
  const used = new Set<Channel>();
  for (const s of sentences) {
    const p = moodOf(s);
    if (p.hits === 0) continue;
    voted++;
    const align = cosine(p.channels, target.channels);
    const intMatch = 1 - Math.abs(p.intensity - target.intensity);
    sum += 0.7 * align + 0.3 * intMatch;
    for (const c of CHANNELS) if (p.channels[c] > 0) used.add(c);
  }
  if (voted === 0) return 0.5; // a senseless passage: neutral, never rewarded
  const variety = used.size / CHANNELS.length;
  return clamp((sum / voted) * (0.85 + 0.15 * variety), 0, 1);
}
