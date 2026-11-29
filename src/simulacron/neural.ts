// ═══════════════════════════════════════════════════════════════════════════
//  TINY TRANSFORMER  —  Multi-Layer, Multi-Head Causal GPT in pure TypeScript.
//
//  Architecture (Pre-LN GPT with weight tying):
//    tok_emb[ids] + pos_emb[0..L-1]
//    × nLayers:
//      → LayerNorm → Multi-Head Causal Self-Attention (nHeads) → Residual
//      → LayerNorm → GELU FFN (d → d2 → d)                      → Residual
//    → final LayerNorm
//    → logits = H · E^T + bout   (tied input/output embeddings!)
//
//  Why weight tying + multi-layer multi-head matters:
//    • 2+ layers enable composition & induction heads (attending to context
//      and copying/continuing structure from the prompt).
//    • 4 heads separate syntax, local collocation, subject tracking, and
//      topical conditioning across the window.
//    • Weight tying cuts output parameters by half and aligns embedding space
//      with next-token prediction.
// ═══════════════════════════════════════════════════════════════════════════

export interface ModelConfig {
  vocab: number;
  d: number;
  d2: number;
  ctx: number;
  nLayers: number;
  nHeads: number;
}

export interface LayerParams {
  g1: Float32Array;
  l1: Float32Array;
  Wqkv: Float32Array; // d × (3*d)
  bqkv: Float32Array; // 3*d
  Wo: Float32Array;   // d × d
  bo: Float32Array;   // d
  g2: Float32Array;
  l2: Float32Array;
  W1: Float32Array;   // d × d2
  b1: Float32Array;   // d2
  W2: Float32Array;   // d2 × d
  b2: Float32Array;   // d
}

export interface ModelParams {
  E: Float32Array; // V × d  (also tied as Wout!)
  P: Float32Array; // ctx × d
  layers: LayerParams[];
  gf: Float32Array; // final LN gamma (d)
  lf: Float32Array; // final LN beta (d)
  bout: Float32Array; // V
}

export function flatArrays(p: ModelParams): Float32Array[] {
  const arr: Float32Array[] = [p.E, p.P];
  for (const l of p.layers) {
    arr.push(l.g1, l.l1, l.Wqkv, l.bqkv, l.Wo, l.bo, l.g2, l.l2, l.W1, l.b1, l.W2, l.b2);
  }
  arr.push(p.gf, p.lf, p.bout);
  return arr;
}

export function paramSizes(cfg: ModelConfig): number[] {
  const { vocab: V, d, d2, ctx: C, nLayers } = cfg;
  const sizes: number[] = [V * d, C * d];
  for (let i = 0; i < nLayers; i++) {
    sizes.push(d, d, d * 3 * d, 3 * d, d * d, d, d, d, d * d2, d2, d2 * d, d);
  }
  sizes.push(d, d, V);
  return sizes;
}

export function countParams(cfg: ModelConfig): number {
  return paramSizes(cfg).reduce((a, b) => a + b, 0);
}

export function packParams(cfg: ModelConfig, p: ModelParams): Float32Array {
  const out = new Float32Array(countParams(cfg));
  let off = 0;
  for (const a of flatArrays(p)) {
    out.set(a, off);
    off += a.length;
  }
  return out;
}

export function unpackParams(cfg: ModelConfig, flat: Float32Array): ModelParams {
  const { vocab: V, d, d2, ctx: C, nLayers } = cfg;
  let off = 0;
  const take = (n: number) => {
    const s = flat.subarray(off, off + n);
    off += n;
    return s;
  };
  const E = take(V * d);
  const P = take(C * d);
  const layers: LayerParams[] = [];
  for (let i = 0; i < nLayers; i++) {
    layers.push({
      g1: take(d),
      l1: take(d),
      Wqkv: take(d * 3 * d),
      bqkv: take(3 * d),
      Wo: take(d * d),
      bo: take(d),
      g2: take(d),
      l2: take(d),
      W1: take(d * d2),
      b1: take(d2),
      W2: take(d2 * d),
      b2: take(d),
    });
  }
  const gf = take(d);
  const lf = take(d);
  const bout = take(V);
  return { E, P, layers, gf, lf, bout };
}

export function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[“”]/g, '"')
    .replace(/[—–]/g, " ")
    .replace(/([.,!?;:])/g, " $1 ")
    .replace(/[^\p{L}\p{N}'\s.,!?;:]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean);
}

function rngFactory(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ── Exact GELU (tanh approximation) ────────────────────────────────────────
const SQRT_2_OVER_PI = Math.sqrt(2 / Math.PI);
function geluFwd(x: number): number {
  const t = Math.tanh(SQRT_2_OVER_PI * (x + 0.044715 * x * x * x));
  return 0.5 * x * (1 + t);
}
function geluBwd(x: number): number {
  const x3 = x * x * x;
  const inner = SQRT_2_OVER_PI * (x + 0.044715 * x3);
  const t = Math.tanh(inner);
  const sech2 = 1 - t * t;
  const dInner = SQRT_2_OVER_PI * (1 + 3 * 0.044715 * x * x);
  return 0.5 * (1 + t) + 0.5 * x * sech2 * dInner;
}

// ── Forward & Cache ────────────────────────────────────────────────────────
interface LayerCache {
  X: Float64Array;      // L×d
  A: Float64Array;      // LN1(X) L×d
  mean1: Float64Array;  // L
  inv1: Float64Array;   // L
  QKV: Float64Array;    // L×3d
  At: Float64Array;     // nHeads × L × L
  O: Float64Array;      // L×d
  dropOp: Float64Array | null;
  H1: Float64Array;     // X + Op L×d
  B: Float64Array;      // LN2(H1) L×d
  mean2: Float64Array;  // L
  inv2: Float64Array;   // L
  Fpre: Float64Array;   // L×d2
  F: Float64Array;      // L×d2
  dropG: Float64Array | null;
}

export interface ForwardCache {
  ids: Int32Array;
  layers: LayerCache[];
  HfinalIn: Float64Array; // L×d
  Hf: Float64Array;       // LN_final(HfinalIn) L×d
  meanf: Float64Array;    // L
  invf: Float64Array;     // L
  probs: Float64Array;    // L×V
  lastAttn: Float64Array; // nHeads × L (attention weights of last position for UI)
}

function lnForward(
  X: Float64Array,
  g: Float32Array,
  b: Float32Array,
  L: number,
  d: number
): { Y: Float64Array; mean: Float64Array; inv: Float64Array } {
  const Y = new Float64Array(L * d);
  const mean = new Float64Array(L);
  const inv = new Float64Array(L);
  for (let i = 0; i < L; i++) {
    const off = i * d;
    let m = 0;
    for (let k = 0; k < d; k++) m += X[off + k];
    m /= d;
    let v = 0;
    for (let k = 0; k < d; k++) {
      const t = X[off + k] - m;
      v += t * t;
    }
    const invStd = 1 / Math.sqrt(v / d + 1e-5);
    mean[i] = m;
    inv[i] = invStd;
    for (let k = 0; k < d; k++) {
      Y[off + k] = (X[off + k] - m) * invStd * g[k] + b[k];
    }
  }
  return { Y, mean, inv };
}

function linearFwd(
  X: Float64Array,
  rows: number,
  din: number,
  W: Float32Array,
  b: Float32Array | null,
  dout: number
): Float64Array {
  const Y = new Float64Array(rows * dout);
  for (let i = 0; i < rows; i++) {
    const xo = i * din;
    const yo = i * dout;
    if (b) {
      for (let o = 0; o < dout; o++) Y[yo + o] = b[o];
    }
    for (let k = 0; k < din; k++) {
      const xik = X[xo + k];
      const wk = k * dout;
      for (let o = 0; o < dout; o++) Y[yo + o] += xik * W[wk + o];
    }
  }
  return Y;
}

export function forward(
  p: ModelParams,
  cfg: ModelConfig,
  ids: Int32Array,
  targets?: Int32Array,
  dropout = 0,
  dropRnd?: () => number,
  lastOnly = false // inference: only the final position needs output logits
): { cache: ForwardCache; loss: number } {
  const { d, d2, vocab: V, nLayers, nHeads } = cfg;
  const L = ids.length;
  const hd = d / nHeads;
  const scale = 1 / Math.sqrt(hd);

  let cur = new Float64Array(L * d);
  for (let i = 0; i < L; i++) {
    const eo = ids[i] * d;
    const po = i * d;
    for (let k = 0; k < d; k++) cur[po + k] = p.E[eo + k] + p.P[po + k];
  }

  const layerCaches: LayerCache[] = [];
  let lastAttn = new Float64Array(nHeads * L);

  for (let li = 0; li < nLayers; li++) {
    const lp = p.layers[li];
    const X = cur;
    const { Y: A, mean: mean1, inv: inv1 } = lnForward(X, lp.g1, lp.l1, L, d);
    const QKV = linearFwd(A, L, d, lp.Wqkv, lp.bqkv, 3 * d);

    const At = new Float64Array(nHeads * L * L);
    const O = new Float64Array(L * d);
    const scores = new Float64Array(L);

    for (let h = 0; h < nHeads; h++) {
      const hOff = h * hd;
      const aBase = h * L * L;
      for (let i = 0; i < L; i++) {
        const qi = i * 3 * d + hOff;
        let maxS = -Infinity;
        for (let j = 0; j <= i; j++) {
          const kj = j * 3 * d + d + hOff;
          let s = 0;
          for (let k = 0; k < hd; k++) s += QKV[qi + k] * QKV[kj + k];
          s *= scale;
          scores[j] = s;
          if (s > maxS) maxS = s;
        }
        let sum = 0;
        const rowOff = aBase + i * L;
        for (let j = 0; j <= i; j++) {
          const e = Math.exp(scores[j] - maxS);
          At[rowOff + j] = e;
          sum += e;
        }
        const invSum = 1 / sum;
        for (let j = 0; j <= i; j++) At[rowOff + j] *= invSum;
        if (li === nLayers - 1 && i === L - 1) {
          for (let j = 0; j < L; j++) lastAttn[h * L + j] = At[rowOff + j];
        }

        const oi = i * d + hOff;
        for (let j = 0; j <= i; j++) {
          const w = At[rowOff + j];
          const vj = j * 3 * d + 2 * d + hOff;
          for (let k = 0; k < hd; k++) O[oi + k] += w * QKV[vj + k];
        }
      }
    }

    const Op = linearFwd(O, L, d, lp.Wo, lp.bo, d);
    let dropOp: Float64Array | null = null;
    const keepProb = 1 - dropout;
    if (dropout > 0 && dropRnd) {
      dropOp = new Float64Array(Op.length);
      const scaleDrop = 1 / keepProb;
      for (let i = 0; i < Op.length; i++) {
        const m = dropRnd() < keepProb ? scaleDrop : 0;
        dropOp[i] = m;
        Op[i] *= m;
      }
    }
    const H1 = new Float64Array(L * d);
    for (let i = 0; i < H1.length; i++) H1[i] = X[i] + Op[i];

    const { Y: B, mean: mean2, inv: inv2 } = lnForward(H1, lp.g2, lp.l2, L, d);
    const Fpre = linearFwd(B, L, d, lp.W1, lp.b1, d2);
    const F = new Float64Array(Fpre.length);
    for (let i = 0; i < Fpre.length; i++) F[i] = geluFwd(Fpre[i]);
    const G = linearFwd(F, L, d2, lp.W2, lp.b2, d);
    let dropG: Float64Array | null = null;
    if (dropout > 0 && dropRnd) {
      dropG = new Float64Array(G.length);
      const scaleDrop = 1 / keepProb;
      for (let i = 0; i < G.length; i++) {
        const m = dropRnd() < keepProb ? scaleDrop : 0;
        dropG[i] = m;
        G[i] *= m;
      }
    }

    const H2 = new Float64Array(L * d);
    for (let i = 0; i < H2.length; i++) H2[i] = H1[i] + G[i];

    layerCaches.push({ X, A, mean1, inv1, QKV, At, O, dropOp, H1, B, mean2, inv2, Fpre, F, dropG });
    cur = H2;
  }

  const HfinalIn = cur;
  const { Y: Hf, mean: meanf, inv: invf } = lnForward(HfinalIn, p.gf, p.lf, L, d);

  // Weight-tied output logits: Hf · E^T + bout
  const probs = new Float64Array(L * V);
  let loss = 0;
  const rowLogits = new Float64Array(V);
  for (let i = lastOnly ? L - 1 : 0; i < L; i++) {
    const ho = i * d;
    let maxL = -Infinity;
    for (let v = 0; v < V; v++) {
      let s = p.bout[v];
      const eo = v * d;
      for (let k = 0; k < d; k++) s += Hf[ho + k] * p.E[eo + k];
      rowLogits[v] = s;
      if (s > maxL) maxL = s;
    }
    let sum = 0;
    const po = i * V;
    for (let v = 0; v < V; v++) {
      const e = Math.exp(rowLogits[v] - maxL);
      probs[po + v] = e;
      sum += e;
    }
    const invSum = 1 / sum;
    for (let v = 0; v < V; v++) probs[po + v] *= invSum;
    if (targets) {
      loss -= Math.log(probs[po + targets[i]] + 1e-12);
    }
  }
  if (targets) loss /= L;

  return {
    cache: { ids, layers: layerCaches, HfinalIn, Hf, meanf, invf, probs, lastAttn },
    loss,
  };
}

// ── Backward pass ──────────────────────────────────────────────────────────
function lnBackward(
  dY: Float64Array,
  X: Float64Array,
  g: Float32Array,
  mean: Float64Array,
  inv: Float64Array,
  L: number,
  d: number,
  dX: Float64Array,
  dg: Float64Array,
  dl: Float64Array
): void {
  const yhat = new Float64Array(d);
  const dyg = new Float64Array(d);
  for (let i = 0; i < L; i++) {
    const off = i * d;
    const m = mean[i];
    const invStd = inv[i];
    let sumDyg = 0;
    let sumDygYhat = 0;
    for (let k = 0; k < d; k++) {
      const yh = (X[off + k] - m) * invStd;
      const dyk = dY[off + k];
      const gval = dyk * g[k];
      yhat[k] = yh;
      dyg[k] = gval;
      dg[k] += dyk * yh;
      dl[k] += dyk;
      sumDyg += gval;
      sumDygYhat += gval * yh;
    }
    const md = sumDyg / d;
    const vd = sumDygYhat / d;
    for (let k = 0; k < d; k++) {
      dX[off + k] += invStd * (dyg[k] - md - yhat[k] * vd);
    }
  }
}

function linearBwd(
  X: Float64Array,
  rows: number,
  din: number,
  W: Float32Array,
  dY: Float64Array,
  dout: number,
  dX: Float64Array | null,
  dW: Float64Array | null,
  db: Float64Array | null
): void {
  for (let i = 0; i < rows; i++) {
    const xo = i * din;
    const yo = i * dout;
    if (db) {
      for (let o = 0; o < dout; o++) db[o] += dY[yo + o];
    }
    if (dX) {
      for (let k = 0; k < din; k++) {
        let s = 0;
        const wk = k * dout;
        for (let o = 0; o < dout; o++) s += dY[yo + o] * W[wk + o];
        dX[xo + k] += s;
      }
    }
    if (dW) {
      for (let k = 0; k < din; k++) {
        const xik = X[xo + k];
        const wk = k * dout;
        for (let o = 0; o < dout; o++) dW[wk + o] += xik * dY[yo + o];
      }
    }
  }
}

export type GradArrays = Float64Array[];

export function zeroGrads(cfg: ModelConfig): GradArrays {
  return paramSizes(cfg).map((n) => new Float64Array(n));
}

export function backward(
  p: ModelParams,
  cfg: ModelConfig,
  cache: ForwardCache,
  targets: Int32Array,
  grads: GradArrays
): void {
  const { d, d2, vocab: V, nLayers, nHeads } = cfg;
  const L = cache.ids.length;
  const hd = d / nHeads;
  const scale = 1 / Math.sqrt(hd);

  // Unpack grad arrays matching flatArrays(p) order:
  const gE = grads[0];
  const gP = grads[1];
  const lastIdx = grads.length - 3;
  const ggf = grads[lastIdx];
  const glf = grads[lastIdx + 1];
  const gbout = grads[lastIdx + 2];

  // Cross-entropy dlogits -> dHf, dE (tied!), dbout
  const dHf = new Float64Array(L * d);
  const invL = 1 / L;
  for (let i = 0; i < L; i++) {
    const po = i * V;
    const ho = i * d;
    const tgt = targets[i];
    for (let v = 0; v < V; v++) {
      const dl = cache.probs[po + v] * invL - (v === tgt ? invL : 0);
      if (dl === 0) continue;
      gbout[v] += dl;
      const eo = v * d;
      for (let k = 0; k < d; k++) {
        dHf[ho + k] += dl * p.E[eo + k];
        gE[eo + k] += dl * cache.Hf[ho + k];
      }
    }
  }

  let dCur = new Float64Array(L * d);
  lnBackward(dHf, cache.HfinalIn, p.gf, cache.meanf, cache.invf, L, d, dCur, ggf, glf);

  const dQKV = new Float64Array(L * 3 * d);
  const dAtRow = new Float64Array(L);
  const dSRow = new Float64Array(L);

  for (let li = nLayers - 1; li >= 0; li--) {
    const lp = p.layers[li];
    const lc = cache.layers[li];
    const gBase = 2 + li * 12;
    const gg1 = grads[gBase];
    const gl1 = grads[gBase + 1];
    const gWqkv = grads[gBase + 2];
    const gbqkv = grads[gBase + 3];
    const gWo = grads[gBase + 4];
    const gbo = grads[gBase + 5];
    const gg2 = grads[gBase + 6];
    const gl2 = grads[gBase + 7];
    const gW1 = grads[gBase + 8];
    const gb1 = grads[gBase + 9];
    const gW2 = grads[gBase + 10];
    const gb2 = grads[gBase + 11];

    // H2 = H1 + G
    const dH1 = dCur.slice();
    const dG = dCur.slice();
    if (lc.dropG) {
      for (let i = 0; i < dG.length; i++) dG[i] *= lc.dropG[i];
    }

    // G = F W2 + b2
    const dF = new Float64Array(L * d2);
    linearBwd(lc.F, L, d2, lp.W2, dG, d, dF, gW2, gb2);

    // F = gelu(Fpre)
    for (let i = 0; i < dF.length; i++) dF[i] *= geluBwd(lc.Fpre[i]);

    // Fpre = B W1 + b1
    const dB = new Float64Array(L * d);
    linearBwd(lc.B, L, d, lp.W1, dF, d2, dB, gW1, gb1);

    // B = LN2(H1)
    lnBackward(dB, lc.H1, lp.g2, lc.mean2, lc.inv2, L, d, dH1, gg2, gl2);

    // H1 = X + Op
    const dX = dH1.slice();
    const dOp = dH1.slice();
    if (lc.dropOp) {
      for (let i = 0; i < dOp.length; i++) dOp[i] *= lc.dropOp[i];
    }

    // Op = O Wo + bo
    const dO = new Float64Array(L * d);
    linearBwd(lc.O, L, d, lp.Wo, dOp, d, dO, gWo, gbo);

    // Attention backward per head
    dQKV.fill(0);
    for (let h = 0; h < nHeads; h++) {
      const hOff = h * hd;
      const aBase = h * L * L;
      for (let i = 0; i < L; i++) {
        const oi = i * d + hOff;
        const rowOff = aBase + i * L;
        let dot = 0;
        for (let j = 0; j <= i; j++) {
          const w = lc.At[rowOff + j];
          const vj = j * 3 * d + 2 * d + hOff;
          let da = 0;
          for (let k = 0; k < hd; k++) {
            da += dO[oi + k] * lc.QKV[vj + k];
            dQKV[vj + k] += w * dO[oi + k];
          }
          dAtRow[j] = da;
          dot += da * w;
        }
        for (let j = 0; j <= i; j++) {
          dSRow[j] = lc.At[rowOff + j] * (dAtRow[j] - dot) * scale;
        }
        const qi = i * 3 * d + hOff;
        for (let j = 0; j <= i; j++) {
          const g = dSRow[j];
          const kj = j * 3 * d + d + hOff;
          for (let k = 0; k < hd; k++) {
            dQKV[qi + k] += g * lc.QKV[kj + k];
            dQKV[kj + k] += g * lc.QKV[qi + k];
          }
        }
      }
    }

    // QKV = A Wqkv + bqkv
    const dA = new Float64Array(L * d);
    linearBwd(lc.A, L, d, lp.Wqkv, dQKV, 3 * d, dA, gWqkv, gbqkv);

    // A = LN1(X)
    lnBackward(dA, lc.X, lp.g1, lc.mean1, lc.inv1, L, d, dX, gg1, gl1);

    dCur = dX;
  }

  // X0 = E[ids] + P
  for (let i = 0; i < L; i++) {
    const eo = cache.ids[i] * d;
    const po = i * d;
    for (let k = 0; k < d; k++) {
      gE[eo + k] += dCur[po + k];
      gP[po + k] += dCur[po + k];
    }
  }
}

export function initParams(cfg: ModelConfig, seed = 424242): ModelParams {
  const rnd = rngFactory(seed);
  const { vocab: V, d, d2, ctx: C, nLayers } = cfg;
  const fillNorm = (arr: Float32Array, scale: number) => {
    for (let i = 0; i < arr.length; i++) {
      // Box-Muller
      const u = Math.max(1e-7, rnd());
      const v = rnd();
      arr[i] = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v) * scale;
    }
  };
  const E = new Float32Array(V * d);
  const P = new Float32Array(C * d);
  fillNorm(E, 0.04);
  fillNorm(P, 0.02);

  const layers: LayerParams[] = [];
  const resScale = 1 / Math.sqrt(2 * nLayers);
  for (let li = 0; li < nLayers; li++) {
    const g1 = new Float32Array(d).fill(1);
    const l1 = new Float32Array(d);
    const Wqkv = new Float32Array(d * 3 * d);
    const bqkv = new Float32Array(3 * d);
    const Wo = new Float32Array(d * d);
    const bo = new Float32Array(d);
    const g2 = new Float32Array(d).fill(1);
    const l2 = new Float32Array(d);
    const W1 = new Float32Array(d * d2);
    const b1 = new Float32Array(d2);
    const W2 = new Float32Array(d2 * d);
    const b2 = new Float32Array(d);

    fillNorm(Wqkv, Math.sqrt(1 / d));
    fillNorm(Wo, Math.sqrt(1 / d) * resScale);
    fillNorm(W1, Math.sqrt(1 / d));
    fillNorm(W2, Math.sqrt(1 / d2) * resScale);

    layers.push({ g1, l1, Wqkv, bqkv, Wo, bo, g2, l2, W1, b1, W2, b2 });
  }
  const gf = new Float32Array(d).fill(1);
  const lf = new Float32Array(d);
  const bout = new Float32Array(V);
  return { E, P, layers, gf, lf, bout };
}

export interface TrainStats {
  steps: number;
  loss: number;
  valLoss: number;
  initialLoss: number;
  params: number;
  vocab: number;
  d: number;
  nLayers: number;
  nHeads: number;
  ctx: number;
  tokens: number;
  sequences: number;
  seconds: number;
}

export interface TrainedModel {
  config: ModelConfig;
  weights: Float32Array;
  vocab: string[];
  stats: TrainStats;
}

/**
 * Trains the multi-layer, multi-head GPT with AdamW + linear warmup + cosine
 * learning-rate decay on shuffled sentence-grouped passages from the corpus.
 */
export function train(
  lines: string[],
  cfgBase: Omit<ModelConfig, "vocab">,
  opts: {
    steps?: number;
    batch?: number;
    lr?: number;
    weightDecay?: number;
    dropout?: number;
    seed?: number;
    vocabLimit?: number;
    /** Keep this vocabulary exactly (used with initFrom for warm starts). */
    fixedVocab?: string[];
    /** Packed weights to continue training from instead of a fresh init. */
    initFrom?: Float32Array;
    onLog?: (step: number, loss: number, valLoss: number, lr: number) => void;
  } = {}
): TrainedModel {
  const steps = opts.steps ?? 2000;
  const batchSize = opts.batch ?? 8;
  const maxLr = opts.lr ?? 0.004;
  const minLr = maxLr * 0.08;
  const wd = opts.weightDecay ?? 0.03;
  const dropout = opts.dropout ?? 0.12;
  const vocabLimit = opts.vocabLimit ?? 650;
  const rnd = rngFactory(opts.seed ?? 202604);

  const freq: Record<string, number> = {};
  const docs: string[][] = lines.map((line) => {
    const toks = tokenize(line);
    for (const t of toks) freq[t] = (freq[t] || 0) + 1;
    return toks;
  });

  // fixedVocab (merge/warm-start): keep the shipped vocabulary exactly, so
  // every weight lands in the same place as the model we start from.
  let vocab: string[];
  if (opts.fixedVocab) {
    vocab = opts.fixedVocab;
  } else {
    const specials = ["<pad>", "<bos>", "<eos>"];
    const sorted = Object.keys(freq)
      .sort((a, b) => freq[b] - freq[a])
      .slice(0, vocabLimit - specials.length);
    vocab = [...specials, ...sorted];
  }
  const word2idx: Record<string, number> = {};
  vocab.forEach((w, i) => (word2idx[w] = i));

  // Keep a deterministic 90/10 train/val split of multi-sentence blocks so we
  // can actually watch real generalization (valLoss) rather than memorization.
  const bosId = word2idx["<bos>"];
  const eosId = word2idx["<eos>"];
  const periodId = word2idx["."];
  const padId = word2idx["<pad>"];

  const blocks: number[][] = [];
  const chunk = 4;
  for (let i = 0; i < docs.length; i += chunk) {
    const seq: number[] = [bosId];
    for (const doc of docs.slice(i, i + chunk)) {
      for (const t of doc) {
        const idx = word2idx[t];
        if (idx !== undefined) seq.push(idx);
        // Fixed vocab (merge): a word the shipped model doesn't know is
        // skipped — never taught as pad noise.
        else if (!opts.fixedVocab) seq.push(padId);
      }
      if (doc[doc.length - 1] !== "." && periodId !== undefined) seq.push(periodId);
    }
    seq.push(eosId);
    blocks.push(seq);
  }

  // Deterministic permutation of blocks for train/val split.
  const perm = blocks.map((_, i) => i);
  for (let i = perm.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [perm[i], perm[j]] = [perm[j], perm[i]];
  }
  const valCount = Math.max(2, Math.floor(perm.length * 0.1));
  const valStream: number[] = [];
  const trainStream: number[] = [];
  perm.forEach((bi, idx) => {
    (idx < valCount ? valStream : trainStream).push(...blocks[bi]);
  });

  const C = cfgBase.ctx;
  const makeWindows = (stream: number[], stride: number) => {
    const out: { input: Int32Array; target: Int32Array }[] = [];
    for (let i = 0; i + C < stream.length; i += stride) {
      out.push({
        input: Int32Array.from(stream.slice(i, i + C)),
        target: Int32Array.from(stream.slice(i + 1, i + C + 1)),
      });
    }
    return out;
  };
  const trainWin = makeWindows(trainStream, 1);
  const valWin = makeWindows(valStream, Math.max(1, Math.floor(C / 2)));

  const cfg: ModelConfig = { ...cfgBase, vocab: vocab.length };
  // Warm start (merge): unpack the shipped weights instead of initializing.
  if (opts.initFrom && opts.initFrom.length !== countParams(cfg)) {
    throw new Error(
      `initFrom has ${opts.initFrom.length} floats but the config needs ${countParams(cfg)}`
    );
  }
  const p = opts.initFrom
    ? unpackParams(cfg, opts.initFrom)
    : initParams(cfg, opts.seed ?? 424242);
  const pArrs = flatArrays(p);
  const mArrs = zeroGrads(cfg);
  const vArrs = zeroGrads(cfg);
  // Don't apply weight decay to biases / LayerNorm gains / embeddings.
  const decayMask = pArrs.map((arr, idx) => idx >= 2 && arr.length > cfg.d);

  const beta1 = 0.9;
  const beta2 = 0.98;
  const eps = 1e-8;
  const warmup = Math.max(20, Math.floor(steps * 0.08));
  const t0 = Date.now();
  let initialLoss = 0;
  let lastLoss = 0;
  let lastVal = 0;

  const evalVal = () => {
    const sampleN = Math.min(16, valWin.length);
    let sum = 0;
    for (let i = 0; i < sampleN; i++) {
      const ex = valWin[(i * 7) % valWin.length];
      sum += forward(p, cfg, ex.input, ex.target).loss;
    }
    return sum / Math.max(1, sampleN);
  };

  for (let step = 0; step < steps; step++) {
    const grads = zeroGrads(cfg);
    let batchLoss = 0;
    for (let b = 0; b < batchSize; b++) {
      const ex = trainWin[Math.floor(rnd() * trainWin.length)];
      const { cache, loss } = forward(p, cfg, ex.input, ex.target, dropout, rnd);
      batchLoss += loss;
      backward(p, cfg, cache, ex.target, grads);
    }
    batchLoss /= batchSize;
    const invB = 1 / batchSize;
    for (const g of grads) {
      for (let i = 0; i < g.length; i++) g[i] *= invB;
    }

    let norm = 0;
    for (const g of grads) {
      for (let i = 0; i < g.length; i++) norm += g[i] * g[i];
    }
    norm = Math.sqrt(norm);
    const clip = norm > 1.0 ? 1.0 / norm : 1.0;

    // Warmup + cosine decay
    let lr = maxLr;
    if (step < warmup) {
      lr = minLr + ((maxLr - minLr) * (step + 1)) / warmup;
    } else {
      const prog = (step - warmup) / Math.max(1, steps - warmup);
      lr = minLr + 0.5 * (maxLr - minLr) * (1 + Math.cos(Math.PI * prog));
    }

    const t = step + 1;
    const bc1 = 1 - Math.pow(beta1, t);
    const bc2 = 1 - Math.pow(beta2, t);
    for (let pi = 0; pi < pArrs.length; pi++) {
      const pk = pArrs[pi];
      const gk = grads[pi];
      const mk = mArrs[pi];
      const vk = vArrs[pi];
      const decay = decayMask[pi] ? wd : 0;
      for (let i = 0; i < pk.length; i++) {
        const gi = gk[i] * clip;
        mk[i] = beta1 * mk[i] + (1 - beta1) * gi;
        vk[i] = beta2 * vk[i] + (1 - beta2) * gi * gi;
        const mh = mk[i] / bc1;
        const vh = vk[i] / bc2;
        pk[i] -= lr * (mh / (Math.sqrt(vh) + eps) + decay * pk[i]);
      }
    }

    lastLoss = batchLoss;
    if (step === 0) initialLoss = batchLoss;
    if (step % 100 === 0 || step === steps - 1) {
      lastVal = evalVal();
      opts.onLog?.(step, lastLoss, lastVal, lr);
    }
  }

  return {
    config: cfg,
    weights: packParams(cfg, p),
    vocab,
    stats: {
      steps,
      loss: lastLoss,
      valLoss: lastVal,
      initialLoss,
      params: countParams(cfg),
      vocab: cfg.vocab,
      d: cfg.d,
      nLayers: cfg.nLayers,
      nHeads: cfg.nHeads,
      ctx: cfg.ctx,
      tokens: trainStream.length + valStream.length,
      sequences: trainWin.length,
      seconds: Math.round((Date.now() - t0) / 100) / 10,
    },
  };
}

// ── Inference ──────────────────────────────────────────────────────────────
export class NeuralTransformer {
  cfg: ModelConfig;
  params: ModelParams;
  vocab: string[];
  word2idx: Record<string, number>;

  constructor(cfg: ModelConfig, vocab: string[], weights: Float32Array) {
    this.cfg = cfg;
    this.vocab = vocab;
    this.params = unpackParams(cfg, weights);
    this.word2idx = {};
    vocab.forEach((w, i) => {
      this.word2idx[w] = i;
    });
  }

  /**
   * Returns next-token distribution AND the last layer's multi-head
   * attention weights over the context tokens (averaged across heads).
   */
  step(context: number[]): { probs: Float64Array; attn: number[] } {
    const C = this.cfg.ctx;
    let ids = context.slice(-C);
    if (ids.length === 0) ids = [this.word2idx["<bos>"] ?? 1];
    const idsArr = Int32Array.from(ids);
    const { cache } = forward(this.params, this.cfg, idsArr, undefined, 0, undefined, true);
    const V = this.cfg.vocab;
    const L = ids.length;
    const last = (L - 1) * V;
    const probs = new Float64Array(V);
    probs.set(cache.probs.subarray(last, last + V));

    // Mean attention across heads from the last token over its context.
    const attn = new Array<number>(L).fill(0);
    for (let h = 0; h < this.cfg.nHeads; h++) {
      for (let j = 0; j < L; j++) {
        attn[j] += cache.lastAttn[h * L + j] / this.cfg.nHeads;
      }
    }
    return { probs, attn };
  }

  next(context: number[]): Float64Array {
    return this.step(context).probs;
  }
}
