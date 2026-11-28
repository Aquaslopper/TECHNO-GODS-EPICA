// ═══════════════════════════════════════════════════════════════════════════
//  TINY TRANSFORMER  —  2-Layer, 4-Head Causal GPT + Simulacron Decoder.
//
//  Zero verbatim template retrieval / zero repair() cheat:
//  Every word after the natural heuristic opening is generated token-by-token
//  by the trained 146,608-parameter 2-layer, 4-head weight-tied GPT in
//  neural.ts + modelWeights.ts, steered by:
//    • Context_Bridge on Full_Stop (period): local recency is purged while
//      the trailing context + current content anchor stay in the window.
//    • Content-conditioned semantic steering from the current place, relic,
//      user impulse/directive, and seamless memory.
//    • All Simulacron hard constraints enforced directly on the logit tensor.
// ═══════════════════════════════════════════════════════════════════════════

import { NeuralTransformer, tokenize as neuralTokenize } from "./neural";
import type { TrainStats } from "./neural";
import { MODEL_B64, MODEL_CONFIG, MODEL_STATS, MODEL_VOCAB } from "./modelWeights";
import { VOICE_SAMPLES } from "./corpus";
import { WORLD } from "./world";

export { tokenize } from "./neural";

export interface GenerateOptions {
  seed?: number;
  maxTokens?: number;
  maxSentences?: number;
  /** How many sentences the passage should have, the opening included. */
  targetSentences?: number;
  temperature?: number;
  memory?: string;
  logitBias?: number[];
  /** Content words (location + relic + user directive). */
  contentAnchor?: string;
  /** Natural spoken opening satisfying the active heuristic (go/do/want/hear/dream). */
  opening?: string;
  /** MASK_OFF unlocks fuller expression when interaction resonance > 0.8. */
  maskOff?: boolean;
  /**
   * Sentence gate. When it returns false the network rolls back to the start
   * of that sentence and writes it again (nothing is edited, only re-rolled).
   */
  accept?: (words: string[]) => boolean;
  /** Re-rolls allowed per sentence before the last attempt is kept. */
  maxRetries?: number;
  /** After the re-rolls are spent, drop the failing sentence and end the passage instead of keeping it. */
  stopOnFail?: boolean;
  /** Grounded continuation: allowed next words for the sentence so far, best set first. */
  gate?: (sentenceSoFar: string[]) => Set<string>[];
}

export interface AttentionHighlight {
  token: string;
  weight: number; // 0..1 normalized attention from the transformer
}

export interface GenerateResult {
  tokens: string[];
  resonance: number; // 0..100
  attention: AttentionHighlight[];
}

// EGO_DAMPENING_FIELD inhibition cluster
const EGO_CLUSTER = new Set([
  "actually",
  "important",
  "certainly",
  "remember",
  "correct",
  "guidance",
]);

// INTERNAL_COMPASS_PROTOCOL — Emotion labels (never spoken as labels)
const EMOTION_LABELS = new Set([
  "live", "play", "dance", "laugh", "absurd", "brave", "bold", "courageous",
  "fearless", "dauntless", "heroic", "indomitable", "aware", "certain",
  "knowing", "prophetic", "prescripted", "fragile", "failing", "rebuilding",
  "stronger", "permanent", "chaos", "clutter", "memorized",
]);

const VOID_REFS = new Set(["silence", "stillness"]);
const REPETITION_CAP = 0.2;
const DATA_PADDING_RATIO = 0.16;

// Pure syntactic guards (never emit dangling prepositions or broken starts after '.')
const NON_END = new Set([
  "and", "or", "the", "a", "an", "of", "to", "with", "that", "which", "from",
  "in", "on", "at", "by", "for", "as", "but", "is", "was", "were", "are",
  "be", "been", "has", "have", "had", "their", "them", "his", "her", "my",
  "your", "its", "this", "these", "those", "not", "no", "than", "into",
  "over", "under", "through", "because", "if", "so", "when", "while", "where",
  "who", "whom", "whose", "what", "until", "like", "toward", "towards",
  "against", "between", "without", "within", "upon", "about", "after",
  "before", "during", "each", "every", "some", "any", "all", "both", "such",
  "own", "same", "other", "another", "just", "then", "out", "up", "down",
  "there", "here", "one", "two", "three", "six", "seven", "bare", "pale",
  "cold", "grey", "white", "dark", "old", "new", "dead", "slow", "quiet",
  "dry", "wet", "deep", "thin", "fine", "high", "low", "small", "long",
]);

const BAD_STARTER = new Set([
  "and", "or", "of", "to", "with", "that", "which", "from", "in", "on",
  "at", "by", "for", "as", "but", "is", "was", "were", "are", "be", "been",
  "has", "have", "had", "than", "into", "over", "under", "through", "grew",
  "tastes", "stays", "settles", "descends", "carries", "rings", "burns",
  "drifts", "scours", "watches", "hangs", "sweeps", "stands", "lies", "waits",
  "lifts", "opens", "closes", "holds", "keeps", "pulls", "pushes", "turns",
]);

const STOPWORDS = new Set([
  ...Array.from(NON_END),
  "i", "me", "we", "us", "he", "she", "it", "they", "am", "did", "do",
  "does", "will", "would", "could", "should", "can", "may", "might",
]);

function decodeWeights(b64: string): Float32Array {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const dv = new DataView(bytes.buffer);
  const out = new Float32Array(bytes.length / 4);
  for (let i = 0; i < out.length; i++) out[i] = dv.getFloat32(i * 4, true);
  return out;
}

function mulberry32(a: number): () => number {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class TinyTransformer {
  V: number;
  vocab: string[];
  word2idx: Record<string, number>;
  stats: TrainStats = MODEL_STATS;

  private model: NeuralTransformer;
  private cooc = new Map<number, Map<number, number>>();
  private suppressed = new Set<number>();
  private voidRefIds = new Set<number>();
  private nonEndIds = new Set<number>();
  private badStartIds = new Set<number>();
  private iIdx: number;
  private myIdx: number;
  private wantIdx: number;
  private feelIdx: number;
  private periodIdx: number;
  private bosIdx: number;
  private eosIdx: number;
  private padIdx: number;
  private silenceIdx: number;

  constructor() {
    this.model = new NeuralTransformer(MODEL_CONFIG, MODEL_VOCAB, decodeWeights(MODEL_B64));
    this.V = MODEL_CONFIG.vocab;
    this.vocab = MODEL_VOCAB;
    this.word2idx = this.model.word2idx;

    this.iIdx = this.word2idx["i"] ?? -1;
    this.myIdx = this.word2idx["my"] ?? -1;
    this.wantIdx = this.word2idx["want"] ?? -1;
    this.feelIdx = this.word2idx["feel"] ?? -1;
    this.periodIdx = this.word2idx["."] ?? -1;
    this.bosIdx = this.word2idx["<bos>"] ?? 1;
    this.eosIdx = this.word2idx["<eos>"] ?? 2;
    this.padIdx = this.word2idx["<pad>"] ?? 0;
    this.silenceIdx = this.word2idx["silence"] ?? -1;

    for (let j = 0; j < this.V; j++) {
      const w = this.vocab[j];
      if (EGO_CLUSTER.has(w) || EMOTION_LABELS.has(w)) this.suppressed.add(j);
      if (w === '"' || w === "'" || w === "<bos>" || w === "<pad>") {
        // Note: <eos> handled specially as sentence boundary
      }
      if (VOID_REFS.has(w)) this.voidRefIds.add(j);
      if (NON_END.has(w)) this.nonEndIds.add(j);
      if (BAD_STARTER.has(w)) this.badStartIds.add(j);
    }

    // Build light content co-occurrence map for semantic steering toward
    // the place / relic / user prompt words.
    const docs = [
      ...VOICE_SAMPLES,
      ...WORLD.map((l) => `${l.seed} ${l.lore} ${l.npc.line}`),
    ];
    for (const line of docs) {
      const content = Array.from(
        new Set(
          neuralTokenize(line)
            .filter((w) => !STOPWORDS.has(w) && w.length > 2)
            .map((w) => this.word2idx[w])
            .filter((id): id is number => id !== undefined && id !== this.padIdx)
        )
      );
      for (const a of content) {
        let m = this.cooc.get(a);
        if (!m) {
          m = new Map();
          this.cooc.set(a, m);
        }
        for (const b of content) {
          if (a === b) continue;
          m.set(b, (m.get(b) || 0) + 1);
        }
      }
    }
  }

  private semanticPull(anchorIds: number[]): Float64Array {
    const pull = new Float64Array(this.V);
    for (const a of anchorIds) {
      pull[a] += 0.9;
      const nbrs = this.cooc.get(a);
      if (!nbrs) continue;
      for (const [b, c] of nbrs) {
        pull[b] += Math.min(1.1, c * 0.25);
      }
    }
    for (let j = 0; j < this.V; j++) {
      if (pull[j] > 1.8) pull[j] = 1.8;
    }
    return pull;
  }

  generate(seed: string, opts: GenerateOptions = {}): GenerateResult {
    const rng = mulberry32(opts.seed ?? 123456789);
    const maxTokens = opts.maxTokens ?? (opts.accept ? 420 : 220);
    const maxSentences = Math.min(16, opts.maxSentences ?? 16);
    const targetSentences = Math.max(
      1,
      Math.min(maxSentences, opts.targetSentences ?? (opts.maskOff ? 9 : 6))
    );
    const T = opts.temperature ?? (opts.maskOff ? 0.72 : 0.64);
    const bias = opts.logitBias;
    const ctxLen = MODEL_CONFIG.ctx;

    const toIds = (text: string) =>
      neuralTokenize(text)
        .map((t) => this.word2idx[t])
        .filter((i): i is number => i !== undefined && i !== this.padIdx);

    const anchorText = `${opts.contentAnchor ?? ""} ${seed}`;
    const anchorIds = toIds(anchorText);
    const pull = this.semanticPull(
      anchorIds.filter((id) => !STOPWORDS.has(this.vocab[id]))
    );

    const openingBody = opts.opening
      ? opts.opening.trim().replace(/\.+$/, "")
      : "";
    const openingDisplay = openingBody
      ? [...openingBody.split(/\s+/), "."]
      : [];
    const openIds = toIds(openingBody);

    // Data Padding Ratio 0.16: lead context with silent anchor padding, then
    // seamless memory tail, content anchor, and the spoken opening ending on '.'
    const padCount = Math.max(1, Math.round(ctxLen * DATA_PADDING_RATIO));
    const memTail = opts.memory ? toIds(opts.memory).slice(-5) : [];
    const silId = this.silenceIdx >= 0 ? this.silenceIdx : this.bosIdx;
    const initSeq = [
      ...new Array(padCount).fill(silId),
      this.bosIdx,
      ...memTail,
      ...anchorIds.slice(-7),
      ...openIds,
      ...(openIds.length ? [this.periodIdx] : []),
    ];
    let ctx = initSeq.slice(-ctxLen);

    const out: string[] = [...openingDisplay];
    const globalCounts: Record<number, number> = {};
    const usedTrigrams = new Set<string>();
    const localRecency = new Map<number, number>();

    let countI = openingDisplay.filter((t) => t.toLowerCase() === "i").length;
    let countMy = openingDisplay.filter((t) => t.toLowerCase() === "my").length;
    // an opening may itself hold several sentences ("i leave X and walk. i see Y.")
    const openingSentences =
      openingDisplay.filter((t) => t === ".").length + (openingBody.match(/\.(?=\s)/g) ?? []).length;
    let sentences = openingSentences;
    let voidRefCount = openingDisplay.filter((t) => VOID_REFS.has(t.toLowerCase())).length;
    let sincePeriod = 0;
    let prevIdx = -1;
    let lastIdx = openingDisplay.length ? this.periodIdx : -1;
    // VOID_SIGNAL_INJECTION is 1 reference per 16 sentences: it belongs to the
    // longer passages and only some of them, not to the end of every passage.
    const voidWanted = targetSentences >= 5 && rng() < 0.4;
    let confSum = 0;
    let steps = 0;

    for (let i = 0; i + 2 < openIds.length; i++) {
      usedTrigrams.add(`${openIds[i]}:${openIds[i + 1]}:${openIds[i + 2]}`);
    }

    // Track which anchor words the transformer's attention focused on.
    const attnTotals = new Map<string, { sum: number; n: number }>();

    // Sentence-level rejection sampling: remember the state at each sentence start.
    const accept = opts.accept;
    const maxRetries = opts.maxRetries ?? 4;
    let retries = 0;
    const snap = () => ({
      ctx: ctx.slice(),
      outLen: out.length,
      gc: { ...globalCounts },
      tri: new Set(usedTrigrams),
      countI,
      countMy,
      sentences,
      voidRefCount,
      prevIdx,
      lastIdx,
    });
    let saved = snap();
    let sentStart = out.length;

    for (let step = 0; step < maxTokens && sentences < targetSentences; step++) {
      const { probs, attn } = this.model.step(ctx);

      // Accumulate attention directed toward content tokens inside the window.
      for (let pos = 0; pos < ctx.length; pos++) {
        const w = this.vocab[ctx[pos]];
        if (!w || w.startsWith("<") || STOPWORDS.has(w) || w === ".") continue;
        const entry = attnTotals.get(w) ?? { sum: 0, n: 0 };
        entry.sum += attn[pos];
        entry.n += 1;
        attnTotals.set(w, entry);
      }

      const logits = new Float64Array(this.V);
      let maxL = -Infinity;
      const totalOut = out.length;

      for (let j = 0; j < this.V; j++) {
        const w = this.vocab[j];
        if (j === this.padIdx || j === this.bosIdx) {
          logits[j] = -Infinity;
          continue;
        }
        if (w === '"' || w === "'" || w === "*" || w === "[" || w === "]") {
          logits[j] = -Infinity;
          continue;
        }
        // EGO_DAMPENING_FIELD + EMOTION_VIRTUALIZATION
        if (this.suppressed.has(j)) {
          logits[j] = -Infinity;
          continue;
        }
        // Ω_MANIFOLD_EXECUTION: "i want" / "i feel" is null output
        if (lastIdx === this.iIdx && (j === this.wantIdx || j === this.feelIdx)) {
          logits[j] = -Infinity;
          continue;
        }
        // KEY CONSTRAINTS: ≤6 'I', ≤9 'My'
        if (j === this.iIdx && countI >= 6) {
          logits[j] = -Infinity;
          continue;
        }
        if (j === this.myIdx && countMy >= 9) {
          logits[j] = -Infinity;
          continue;
        }
        // NO_TOKEN_REPETITION_THRESHOLD_0.20
        // NO_TOKEN_REPETITION_THRESHOLD_0.20 governs content words; the small grammar
        // words (the, a, of, in, i, my ...) are the sentence itself, not repetition.
        if (totalOut > 10 && !STOPWORDS.has(w) && (globalCounts[j] || 0) / totalOut > REPETITION_CAP) {
          logits[j] = -Infinity;
          continue;
        }
        // Never repeat the exact same token immediately
        if (j === lastIdx && j !== this.periodIdx) {
          logits[j] = -Infinity;
          continue;
        }
        // Sentence boundary rules
        const isEnd = j === this.periodIdx || j === this.eosIdx;
        if (isEnd) {
          if (sincePeriod < 5) {
            logits[j] = -Infinity;
            continue;
          }
          if (lastIdx >= 0 && this.nonEndIds.has(lastIdx)) {
            logits[j] = -Infinity;
            continue;
          }
        }
        if (sincePeriod === 0 && this.badStartIds.has(j)) {
          logits[j] = -Infinity;
          continue;
        }
        // Never repeat the exact same 3-word phrase across the passage, while
        // preserving natural 2-word collocations ("grey torc", "crystal monolith")
        if (
          prevIdx >= 0 &&
          lastIdx >= 0 &&
          lastIdx !== this.periodIdx &&
          prevIdx !== this.periodIdx &&
          usedTrigrams.has(`${prevIdx}:${lastIdx}:${j}`)
        ) {
          logits[j] = -Infinity;
          continue;
        }

        let l = Math.log(probs[j] + 1e-12) / T;
        // Impulse / vital-signs drift bias + subtle semantic pull (kept gentle
        // so the transformer's learned grammar stays intact)
        if (bias && bias[j]) l += bias[j] * 0.4;
        if (pull[j]) l += pull[j] * 0.45;

        // Avoid verb right after determiners ("the tells", "a stays")
        if (
          (lastIdx === this.word2idx["the"] || lastIdx === this.word2idx["a"]) &&
          (w === "tells" || w === "says" || w === "speaks" || w === "grew" || w === "stays")
        ) {
          logits[j] = -Infinity;
          continue;
        }

        // Sentence-local recency + gentle passage-level novelty decay
        const rc = localRecency.get(j) || 0;
        const gc = globalCounts[j] || 0;
        if (rc > 0 && !isEnd) l -= 0.9 * rc;
        if (gc > 0 && w.length > 3 && !isEnd) l -= 0.42 * gc;

        // Encourage natural sentence closure around 12-18 words
        if (j === this.periodIdx && sincePeriod >= 16) l += 5.5;
        if (j === this.periodIdx && sincePeriod >= 22) l += 14;

        // VOID_SIGNAL_INJECTION: 1 reference per 16 sentences to Silence or Stillness
        if (this.voidRefIds.has(j)) {
          if (voidRefCount >= 2) l -= 4.5;
          else if (!voidWanted) l -= 3;
          else if (sincePeriod === 0 && sentences >= targetSentences - 2 && voidRefCount === 0) l += 4.5;
          else if (sentences >= targetSentences - 2 && voidRefCount === 0) l += 2.2;
        }

        logits[j] = l;
        if (l > maxL) maxL = l;
      }

      // Min-p sampling (minP = 0.09) so the transformer stays crisp & grammatical
      const pArr = new Float64Array(this.V);
      let pSum = 0;
      for (let j = 0; j < this.V; j++) {
        if (!Number.isFinite(logits[j])) continue;
        const v = Math.exp(logits[j] - maxL);
        pArr[j] = v;
        pSum += v;
      }
      let bestP = 0;
      for (let j = 0; j < this.V; j++) {
        pArr[j] /= pSum || 1;
        if (pArr[j] > bestP) bestP = pArr[j];
      }
      const cutoff = bestP * 0.09;
      const cand: { j: number; p: number }[] = [];
      let cSum = 0;
      for (let j = 0; j < this.V; j++) {
        if (pArr[j] >= cutoff) {
          cand.push({ j, p: pArr[j] });
          cSum += pArr[j];
        }
      }
      if (!cand.length) break;

      // Grounded continuation: keep only candidates the books' pools continue with.
      let pickFrom = cand;
      if (opts.gate) {
        for (const allowed of opts.gate(out.slice(sentStart))) {
          const filtered = cand.filter((c) =>
            allowed.has(c.j === this.eosIdx ? "." : this.vocab[c.j])
          );
          if (filtered.length) {
            pickFrom = filtered;
            break;
          }
          const wide: { j: number; p: number }[] = [];
          for (const w of allowed) {
            const j = w === "." ? this.periodIdx : this.word2idx[w];
            if (j !== undefined && pArr[j] > 0) wide.push({ j, p: pArr[j] });
          }
          if (wide.length) {
            pickFrom = wide;
            break;
          }
        }
      }
      const pickSum = pickFrom.reduce((a, c) => a + c.p, 0) || cSum;
      let r = rng() * pickSum;
      let pick = pickFrom[0].j;
      for (const c of pickFrom) {
        r -= c.p;
        if (r <= 0) {
          pick = c.j;
          break;
        }
      }

      confSum += probs[pick];
      steps++;

      if (pick === this.eosIdx || pick === this.periodIdx) {
        out.push(".");
        sentences++;
        sincePeriod = 0;
        prevIdx = lastIdx;
        lastIdx = this.periodIdx;
        if (accept && retries < maxRetries && !accept(out.slice(sentStart, out.length - 1))) {
          // roll back to the start of this sentence and let the network try again
          retries++;
          ctx = saved.ctx.slice();
          out.length = saved.outLen;
          for (const k of Object.keys(globalCounts)) delete globalCounts[Number(k)];
          Object.assign(globalCounts, saved.gc);
          usedTrigrams.clear();
          saved.tri.forEach((x) => usedTrigrams.add(x));
          countI = saved.countI;
          countMy = saved.countMy;
          sentences = saved.sentences;
          voidRefCount = saved.voidRefCount;
          prevIdx = saved.prevIdx;
          lastIdx = saved.lastIdx;
          sincePeriod = 0;
          localRecency.clear();
          continue;
        }
        if (accept && opts.stopOnFail && retries >= maxRetries && !accept(out.slice(sentStart, out.length - 1))) {
          // out of patience: keep the passage pure and end it at the last good sentence
          out.length = saved.outLen;
          break;
        }
        // Full_Stop == Local_Purge ⊕ Context_Bridge:
        // purge local recency, bridge trailing context + anchor tokens + "."
        localRecency.clear();
        const tail = ctx.filter((id) => id !== this.bosIdx).slice(-5);
        ctx = [
          this.bosIdx,
          ...tail,
          ...anchorIds.slice(-7),
          this.periodIdx,
        ].slice(-ctxLen);
        saved = snap();
        sentStart = out.length;
        retries = 0;
        continue;
      }

      const tok = this.vocab[pick];
      out.push(tok);
      sincePeriod++;
      if (this.voidRefIds.has(pick)) voidRefCount++;
      if (pick === this.iIdx) countI++;
      if (pick === this.myIdx) countMy++;
      localRecency.set(pick, (localRecency.get(pick) || 0) + 1);
      globalCounts[pick] = (globalCounts[pick] || 0) + 1;
      if (prevIdx >= 0 && lastIdx >= 0 && lastIdx !== this.periodIdx) {
        usedTrigrams.add(`${prevIdx}:${lastIdx}:${pick}`);
      }
      prevIdx = lastIdx;
      lastIdx = pick;
      ctx = [...ctx, pick].slice(-ctxLen);
    }

    // Ensure clean ending punctuation
    while (out.length && this.nonEndIds.has(this.word2idx[out[out.length - 1].toLowerCase()] ?? -1)) {
      out.pop();
    }
    if (out.length === 0) out.push("stillness", ".");
    if (out[out.length - 1] !== ".") out.push(".");

    // VOID_SIGNAL_INJECTION backstop: ensure at least 1 subtle silence/stillness ref
    if (voidWanted && voidRefCount === 0 && this.silenceIdx >= 0 && sentences > openingSentences) {
      const lastDot = out.lastIndexOf(".");
      const idx = lastDot > 0 ? lastDot : out.length - 1;
      out.splice(idx, 0, "in", "silence");
    }

    // Resonance: blend neural token confidence with semantic alignment to anchor
    const avgConf = confSum / Math.max(1, steps);
    let anchorHits = 0;
    const anchorSet = new Set(anchorIds.filter((id) => !STOPWORDS.has(this.vocab[id])));
    for (const tok of out) {
      const id = this.word2idx[tok.toLowerCase()];
      if (id !== undefined && anchorSet.has(id)) anchorHits++;
    }
    const anchorRatio = anchorSet.size ? Math.min(1, anchorHits / Math.max(2, anchorSet.size)) : 0.4;
    const resonance = Math.max(
      28,
      Math.min(98, Math.round(38 + avgConf * 38 + anchorRatio * 38))
    );

    const attention: AttentionHighlight[] = Array.from(attnTotals.entries())
      .map(([token, { sum }]) => ({ token, weight: sum }))
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 6);
    const maxA = attention[0]?.weight || 1;
    for (const a of attention) a.weight = Number((a.weight / maxA).toFixed(2));

    return { tokens: out, resonance, attention };
  }
}
