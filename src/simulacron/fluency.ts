// ═══════════════════════════════════════════════════════════════════════════
//  FLUENCY — choosing the best of several dreams.
//
//  The network is tiny, so any single sample may splice two sentences badly
//  ("i walk out onto the white silt draws my hand"). Instead of repairing the
//  text (which would be a cheat), the simulacron dreams several passages and
//  keeps the one that reads best. Nothing is edited, only chosen.
//
//  A passage scores well when its sentences are built from word-triples the
//  network learned from the books' pools (fluency) and from the pool of the
//  place it is standing in (staying on topic).
// ═══════════════════════════════════════════════════════════════════════════

import { tokenize } from "./neural";
import { VOICE_SAMPLES } from "./corpus";
import { WORLD } from "./world";
import { PHRASES, DREAM_OPENINGS } from "./scenes";
import { POOLS } from "./pools";

// ── The sensory bleed: every story dropped into styles/ joins the body layer.
// Hands, breath, eyes and skin are not scoped to a location, so these lines
// live in the shared sets (base / all / allNext) — never in a topic pool.
// Resolved at build time by Vite; any other bundler simply runs without it.
const styleTexts: string[] =
  typeof import.meta.glob === "function"
    ? Object.values(
        import.meta.glob("./styles/*.md", {
          eager: true,
          query: "?raw",
          import: "default",
        }) as Record<string, string>
      )
    : [];

const END = new Set([".", "!", "?"]);

function sentenceTokens(text: string): string[][] {
  const out: string[][] = [];
  let cur: string[] = [];
  for (const t of tokenize(text)) {
    if (END.has(t)) {
      if (cur.length) out.push(cur);
      cur = [];
    } else cur.push(t);
  }
  if (cur.length) out.push(cur);
  return out;
}

function trigrams(words: string[]): string[] {
  const w = ["<s>", ...words, "</s>"];
  const out: string[] = [];
  for (let i = 0; i + 2 < w.length; i++) out.push(`${w[i]} ${w[i + 1]} ${w[i + 2]}`);
  return out;
}

function addTo(set: Set<string>, text: string) {
  for (const s of sentenceTokens(text)) for (const g of trigrams(s)) set.add(g);
}

// ── what well-formed sentences look like ──
const base = new Set<string>();
VOICE_SAMPLES.forEach((l) => addTo(base, l));
for (const l of WORLD) {
  addTo(base, l.lore);
  addTo(base, l.npc.line);
}
for (const p of Object.values(PHRASES)) {
  p.arrive.forEach((l) => addTo(base, l));
  p.extraLines.forEach((l) => addTo(base, l));
}
DREAM_OPENINGS.forEach((l) => addTo(base, l));
styleTexts.forEach((t) => addTo(base, t));

const poolSets: Record<string, Set<string>> = {};
const all = new Set(base);
for (const pool of POOLS) {
  const s = new Set<string>();
  for (const line of [...pool.leads, ...pool.bodies, ...pool.sensations, ...pool.closings]) {
    addTo(s, line);
    addTo(all, line);
  }
  poolSets[pool.topic] = s;
}

const TOPIC_OF: Record<string, string[]> = {
  rift: ["rift"],
  cliff: ["cliffs"],
  plain: ["plain"],
  khersitorn: ["khersitorn"],
  tombs: ["tombs"],
  gate: ["gate"],
  basin: ["basin"],
  taufield: ["taufield"],
  tree: ["tombs"],
  treeship: ["treeship"],
  farcaster: ["farcaster"],
  poets: ["poets"],
  benares: ["benares"],
  grass: ["grass"],
  tesla: ["tesla"],
  muriah: ["muriah"],
  finiah: ["finiah"],
  manycolored: ["manycolored"],
  rhone: ["rhone"],
};

// An examined relic or a spoken impulse can pull in a neighbouring pool.
const KEYWORD_POOLS: [RegExp, string][] = [
  [/treeship|templar|\berg\b|yggdrasill/, "treeship"],
  [/farcaster|portal|hegemony|worldweb/, "farcaster"],
  [/city of poets|cantos|silenus|manuscript/, "poets"],
  [/barge|manta|hoolie|benares/, "benares"],
  [/windwagon|sea of grass/, "grass"],
  [/tesla|lightning/, "tesla"],
  [/muriah|chaliko|golden palace|tanu court/, "muriah"],
  [/finiah|ogre|ladders|obsidian armour/, "finiah"],
  [/mammoth|balloon|wildflower|deer/, "manycolored"],
  [/rhone|rapids|bubble boat|gorge/, "rhone"],
  [/shrike|tree of pain|chrome|monolith|sphinx|jade|time tombs/, "tombs"],
  [/cairn|white silver plain/, "plain"],
  [/khersitorn|lowlife|blood metal|grey torc|chisel/, "khersitorn"],
  [/guderian|group green|castle gateway/, "gate"],
  [/muriah|golden torc|firvulag|flood/, "basin"],
  [/tau field|cruciform|bikura|farcaster|old earth/, "taufield"],
  [/keep chronos|parapet/, "cliffs"],
  [/obsidian seam|petrified|survey/, "rift"],
];

const ownCache = new Map<string, Set<string>>();
function ownSet(topics: string[]): Set<string> {
  const key = topics.join("|");
  let s = ownCache.get(key);
  if (!s) {
    s = new Set(base);
    for (const t of topics) poolSets[t]?.forEach((g) => s!.add(g));
    ownCache.set(key, s);
  }
  return s;
}

/**
 * The pools a passage may draw from: the place's own, plus at most `maxExtra`
 * neighbouring pools that the examined relic or spoken words point at. A place
 * keeps to itself unless it has a reason not to; that is what stops one place's
 * sentences turning up in another.
 */
export function topicsFor(locId: string, dream: boolean, extraText = "", maxExtra = 1): string[] {
  if (dream) return ["dream"];
  const out = [...(TOPIC_OF[locId] ?? ["rift"])];
  const t = extraText.toLowerCase();
  let extra = 0;
  for (const [re, topic] of KEYWORD_POOLS) {
    if (extra >= maxExtra) break;
    if (re.test(t) && !out.includes(topic)) {
      out.push(topic);
      extra++;
    }
  }
  return out;
}

/** Higher is better. Roughly 0..1. */
export function scorePassage(tokens: string[], topics: string[]): number {
  const sents = sentenceTokens(tokens.join(" "));
  if (sents.length === 0) return -1;
  const own = ownSet(topics);
  let sum = 0;
  let bad = 0;
  for (const s of sents) {
    const g = trigrams(s);
    const tot = g.filter((x) => all.has(x)).length / g.length;
    const ow = g.filter((x) => own.has(x)).length / g.length;
    sum += 0.45 * tot + 0.55 * ow;
    if (tot < 0.8) bad += 1;
  }
  return sum / sents.length - (0.4 * bad) / sents.length;
}

// ═══════════════════════════════════════════════════════════════════════════
//  THE GATE — grounded continuation.
//
//  While the network writes, its own ranked candidates for the next word are
//  filtered to continuations it has actually seen, first inside the pool of the
//  place it is standing in, then in any pool. The network still makes every
//  choice; the gate only keeps it from wandering to another place mid-sentence.
// ═══════════════════════════════════════════════════════════════════════════

type NextMap = Map<string, Set<string>>;

// Three words of context: long enough to follow a learned phrase to its end,
// short enough to let the network recombine phrases from the same place.
const CONTEXT = 3;

function keyOf(words: string[]): string {
  return ["<s>", ...words].slice(-CONTEXT).join(" ");
}

function buildNext(lines: string[]): NextMap {
  const m: NextMap = new Map();
  for (const line of lines) {
    for (const s of sentenceTokens(line)) {
      const w = ["<s>", ...s, "."];
      for (let i = 1; i < w.length; i++) {
        const k = w.slice(Math.max(0, i - CONTEXT), i).join(" ");
        let set = m.get(k);
        if (!set) m.set(k, (set = new Set()));
        set.add(w[i]);
      }
    }
  }
  return m;
}

const allLines: string[] = [
  ...VOICE_SAMPLES,
  ...WORLD.flatMap((l) => [l.lore, l.npc.line]),
  ...Object.values(PHRASES).flatMap((p) => [...p.arrive, ...p.extraLines]),
  ...DREAM_OPENINGS,
  ...styleTexts, // the body travels: shared fallback, never a place's own
  ...POOLS.flatMap((p) => [...p.leads, ...p.bodies, ...p.sensations, ...p.closings]),
];
const allNext = buildNext(allLines);
const ownCacheNext = new Map<string, NextMap>();

function ownNext(locId: string, topics: string[], dream: boolean): NextMap {
  const key = `${locId}|${topics.join(",")}|${dream}`;
  let m = ownCacheNext.get(key);
  if (!m) {
    const lines: string[] = [];
    for (const t of topics) {
      const p = POOLS.find((x) => x.topic === t);
      if (p) lines.push(...p.leads, ...p.bodies, ...p.sensations, ...p.closings);
    }
    if (dream) lines.push(...DREAM_OPENINGS);
    else {
      const loc = WORLD.find((l) => l.id === locId);
      if (loc) lines.push(loc.lore, loc.npc.line);
      const ph = PHRASES[locId];
      if (ph) lines.push(...ph.arrive, ...ph.extraLines);
    }
    m = buildNext(lines);
    ownCacheNext.set(key, m);
  }
  return m;
}

/**
 * For the words written so far in this sentence: which next words are allowed,
 * best set first. A passage may not open two sentences with the same two words;
 * that is what used to push the network into dead ends and splices.
 */
export function makeGate(locId: string, topics: string[], dream: boolean) {
  const own = ownNext(locId, topics, dream);
  const starts = new Set<string>();
  return (words: string[]): Set<string>[] => {
    const k = keyOf(words);
    let sets: Set<string>[] = [];
    const a = own.get(k);
    if (a) sets.push(a);
    const b = allNext.get(k);
    if (b) sets.push(b);

    if (words.length === 1) {
      const filtered = sets
        .map((s) => new Set([...s].filter((w) => !starts.has(`${words[0]} ${w}`))))
        .filter((s) => s.size > 0);
      if (filtered.length > 0) sets = filtered;
    } else if (words.length === 2) {
      starts.add(`${words[0]} ${words[1]}`);
    }
    return sets;
  };
}

/**
 * Sentence check used while the network writes. A sentence passes only when every
 * word, in its three-word context, continues a phrase found in the books' text,
 * and the sentence ends where a sentence has ended before. Failing sentences are
 * rolled back and the network writes them again.
 */
export function acceptSentence(words: string[], _topics: string[] | null): boolean {
  const w = ["<s>", ...words, "."];
  for (let i = 1; i < w.length; i++) {
    const k = w.slice(Math.max(0, i - CONTEXT), i).join(" ");
    if (!allNext.get(k)?.has(w[i])) return false;
  }
  return true;
}

/**
 * Topical sentence check: every word must continue a phrase that belongs to the
 * place the simulacron is standing in (its pool, its lore, its voices). A sentence
 * that wanders to another place is rolled back and written again.
 */
export function makeAccept(locId: string, topics: string[], dream: boolean) {
  const own = ownNext(locId, topics, dream);
  return (words: string[]): boolean => {
    const w = ["<s>", ...words, "."];
    for (let i = 1; i < w.length; i++) {
      const k = w.slice(Math.max(0, i - CONTEXT), i).join(" ");
      if (!own.get(k)?.has(w[i])) return false;
    }
    return true;
  };
}
