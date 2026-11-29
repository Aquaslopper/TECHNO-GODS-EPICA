// Offline training for the 2-layer, 4-head weight-tied GPT.
// Run:
//   npx esbuild tools/train.ts --bundle --platform=node --format=esm --outfile=tools/train.mjs
//   node tools/train.mjs
//
// Writes src/simulacron/modelWeights.ts. No repair() cheat: the neural
// network itself is trained on rich, topically coherent passages fusing
// Julian May's The Many-Colored Land, Dan Simmons's Hyperion, and Valerius.

import { writeFileSync, readdirSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import {
  train,
  NeuralTransformer,
  tokenize,
  type ModelConfig,
  type TrainedModel,
} from "../src/simulacron/neural";
import { MODEL_CONFIG, MODEL_VOCAB, MODEL_B64 } from "../src/simulacron/modelWeights";
import { VOICE_SAMPLES, DREAM_SEED } from "../src/simulacron/corpus";
import { WORLD } from "../src/simulacron/world";
import { POOLS } from "../src/simulacron/pools";
import { styleParagraphs } from "../src/simulacron/styleText";

// ── The style pool: every .md in src/simulacron/styles/, read as plain prose.
// No weight, no multiplier — what sits in the folder is what the model meets.
// (Path is anchored to this file, so the trainer runs from anywhere.)
function loadStyleLines(): string[] {
  const dir = fileURLToPath(new URL("../src/simulacron/styles", import.meta.url));
  if (!existsSync(dir)) return [];
  const out: string[] = [];
  for (const f of readdirSync(dir).sort()) {
    if (!f.endsWith(".md")) continue;
    out.push(...styleParagraphs(readFileSync(join(dir, f), "utf8")));
  }
  return out;
}

// ── Coherent two-book + simulacron passage generator for training scale ──
// Every clause obeys PHENOMENOLOGICAL_PURITY (first person, no quotes,
// no asterisks, no ego-cluster, no emotion labels, no "i want"/"i feel").
function buildTrainingLines(): string[] {
  const lines: string[] = [
    ...VOICE_SAMPLES,
    ...WORLD.map((l) => l.lore),
    ...WORLD.map((l) => l.npc.line),
    ...loadStyleLines(),
  ];

  // Expand topically coherent multi-sentence blocks from the domain pools
  // so every word in the vocabulary appears dozens of times across diverse
  // syntactic combinations (preventing overfitting while preserving grammar).
  let s = 20260417;
  const rnd = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = <T,>(arr: T[]) => arr[Math.floor(rnd() * arr.length)];

  for (let rep = 0; rep < 44; rep++) {
    for (const pool of POOLS) {
      const lead = pick(pool.leads);
      const b1 = pick(pool.bodies);
      let b2 = pick(pool.bodies);
      if (b2 === b1 && pool.bodies.length > 1) {
        b2 = pool.bodies[(pool.bodies.indexOf(b1) + 1) % pool.bodies.length];
      }
      const sens = pick(pool.sensations);
      const close = pick(pool.closings);
      // Mix 1 cross-topic convergence bridge sometimes so locations link naturally
      if (rnd() < 0.0) { // no cross-topic splices: they taught the network to wander
        const other = pick(POOLS);
        const ob = pick(other.bodies);
        lines.push(`${lead} ${b1} ${sens} ${ob} ${close}`);
      } else {
        lines.push(`${lead} ${b1} ${b2} ${sens} ${close}`);
      }
    }
  }
  return lines;
}

const lines = buildTrainingLines();
const tokCount = lines.reduce((n, l) => n + tokenize(l).length, 0);
const merge = process.env.MODE === "merge";
const t0 = Date.now();

const onLog = (step: number, loss: number, val: number, curLr: number) =>
  console.log(
    `step=${step} train=${loss.toFixed(3)} val=${val.toFixed(3)} lr=${curLr.toFixed(5)} (${((Date.now() - t0) / 1000).toFixed(1)}s)`
  );

let trained: TrainedModel;
if (merge) {
  // ── MERGE: warm start from the shipped weights — the ~1-minute pass. ──
  // The full corpus (pools + stories) is mixed in so the merge consolidates
  // instead of pulling the model toward only the newest text. The vocabulary
  // is locked to the shipped one; words it has never met are picked up by a
  // full retrain, never faked here.
  const b = Buffer.from(MODEL_B64, "base64");
  const oldFlat = new Float32Array(b.length / 4);
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  for (let i = 0; i < oldFlat.length; i++) oldFlat[i] = dv.getFloat32(i * 4, true);
  const mergeSteps = Number(process.env.MERGE_STEPS ?? 500);
  console.log(
    `MERGE: warm start from modelWeights (${MODEL_CONFIG.vocab} vocab) on ${lines.length} passages (~${tokCount} tokens) | steps=${mergeSteps}`
  );
  trained = train(
    lines,
    {
      d: MODEL_CONFIG.d,
      d2: MODEL_CONFIG.d2,
      ctx: MODEL_CONFIG.ctx,
      nLayers: MODEL_CONFIG.nLayers,
      nHeads: MODEL_CONFIG.nHeads,
    },
    {
      steps: mergeSteps,
      batch: 6,
      lr: 0.002,
      weightDecay: 0.03,
      dropout: 0.1,
      seed: 910421,
      fixedVocab: MODEL_VOCAB,
      initFrom: oldFlat,
      onLog,
    }
  );
} else {
  const steps = Number(process.env.STEPS ?? 1600);
  const d = Number(process.env.DIM ?? 56);
  const d2 = Number(process.env.FF ?? 112);
  const ctx = Number(process.env.CTX ?? 24);
  const nLayers = Number(process.env.LAYERS ?? 2);
  const nHeads = Number(process.env.HEADS ?? 4);
  const batch = Number(process.env.BATCH ?? 6);
  const lr = Number(process.env.LR ?? 0.004);
  const vocabLimit = Number(process.env.VOCAB ?? 950);

  console.log(
    `Training 2-layer 4-head GPT on ${lines.length} passages (~${tokCount} tokens) | steps=${steps} d=${d} ff=${d2} ctx=${ctx} batch=${batch}`
  );

  const base: Omit<ModelConfig, "vocab"> = { d, d2, ctx, nLayers, nHeads };
  trained = train(lines, base, {
    steps,
    batch,
    lr,
    weightDecay: 0.03,
    dropout: 0.1,
    seed: 910421,
    vocabLimit,
    onLog,
  });
}
console.log("Final stats:", trained.stats);

const model = new NeuralTransformer(trained.config, trained.vocab, trained.weights);

function samplePure(prompt: string, seed: number, maxTok = 110): string {
  let s = seed >>> 0;
  const rnd = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const bos = model.word2idx["<bos>"];
  const eos = model.word2idx["<eos>"];
  const pad = model.word2idx["<pad>"];
  const period = model.word2idx["."];
  const toks = tokenize(prompt)
    .map((w) => model.word2idx[w])
    .filter((i) => i !== undefined);
  let ctxIds = [bos, ...toks].slice(-model.cfg.ctx);
  const out: string[] = [];
  for (let i = 0; i < maxTok; i++) {
    const probs = model.next(ctxIds);
    // Min-p + temperature + mild sliding-window repetition penalty
    const recent = new Map<number, number>();
    for (let r = Math.max(0, out.length - 18); r < out.length; r++) {
      const idx = model.word2idx[out[r]];
      if (idx !== undefined && idx !== period) recent.set(idx, (recent.get(idx) || 0) + 1);
    }
    const logits = new Float64Array(probs.length);
    let maxL = -Infinity;
    for (let j = 0; j < probs.length; j++) {
      if (j === pad || j === bos) {
        logits[j] = -Infinity;
        continue;
      }
      let l = Math.log(probs[j] + 1e-12) / 0.72;
      const rc = recent.get(j) || 0;
      if (rc > 0) l -= 0.7 * rc;
      logits[j] = l;
      if (l > maxL) maxL = l;
    }
    // Convert back and apply min-p = 0.05
    let bestP = 0;
    const pArr = new Float64Array(probs.length);
    let pSum = 0;
    for (let j = 0; j < probs.length; j++) {
      if (!Number.isFinite(logits[j])) continue;
      const v = Math.exp(logits[j] - maxL);
      pArr[j] = v;
      pSum += v;
    }
    for (let j = 0; j < probs.length; j++) {
      pArr[j] /= pSum || 1;
      if (pArr[j] > bestP) bestP = pArr[j];
    }
    const cutoff = bestP * 0.05;
    const cand: { j: number; p: number }[] = [];
    let cSum = 0;
    for (let j = 0; j < probs.length; j++) {
      if (pArr[j] >= cutoff) {
        cand.push({ j, p: pArr[j] });
        cSum += pArr[j];
      }
    }
    let r = rnd() * cSum;
    let pick = cand[0]?.j ?? eos;
    for (const c of cand) {
      r -= c.p;
      if (r <= 0) {
        pick = c.j;
        break;
      }
    }
    if (pick === eos) break;
    out.push(model.vocab[pick]);
    ctxIds = [...ctxIds, pick].slice(-model.cfg.ctx);
  }
  return out.join(" ").replace(/ ([.,!?;:])/g, "$1");
}

console.log("\n── PURE NEURAL SAMPLES (ZERO REPAIR) ───────────────────────────");
for (const [label, prompt] of [
  ["DREAM", DREAM_SEED],
  ["RIFT", "i stand in the rift of ophiuchus and"],
  ["TOMBS/SHIRIKE", "inside the sphinx the shrike"],
  ["KHERSITORN", "in khersitorn grey torced lowlives"],
  ["BASIN/MURIAH", "drowned muriah tanu golden torc"],
  ["TAUFIELD/CRUCIFORM", "beneath the closing tau field the cruciform"],
]) {
  console.log(`\n[${label}] ${samplePure(prompt, 555 + label.length)}`);
}

// ── Export weights ───────────────────────────────────────────────────────
const bytes = new Uint8Array(
  trained.weights.buffer,
  trained.weights.byteOffset,
  trained.weights.byteLength
);
const b64 = Buffer.from(bytes).toString("base64");
const file = `// AUTO-GENERATED by tools/train.ts — do not edit by hand.
// ${trained.stats.nLayers}-layer, ${trained.stats.nHeads}-head causal GPT (weight-tied, GELU, Pre-LN).
// ${trained.stats.params} parameters, ${trained.stats.steps} AdamW steps,
// train loss ${trained.stats.loss.toFixed(4)}, val loss ${trained.stats.valLoss.toFixed(4)}.
import type { ModelConfig, TrainStats } from "./neural";

export const MODEL_CONFIG: ModelConfig = ${JSON.stringify(trained.config)};
export const MODEL_STATS: TrainStats = ${JSON.stringify(trained.stats)};
export const MODEL_VOCAB: string[] = ${JSON.stringify(trained.vocab)};
export const MODEL_B64 = "${b64}";
`;
writeFileSync("src/simulacron/modelWeights.ts", file);
console.log(`\nwrote src/simulacron/modelWeights.ts (${(file.length / 1024).toFixed(0)} KB)`);
