// ═══════════════════════════════════════════════════════════════════════════
//  PASSAGE SHAPE — how long a passage is, and what it may not say again.
//
//  The network writes from small pools of sentences, one pool per place. Always
//  writing six sentences from twenty makes every visit sound like the last one,
//  and every place end the same way. Two things keep the dream fresh:
//
//   • each passage picks its own length: sometimes two sentences, sometimes six
//   • the simulacron remembers what it has just said, and will not say it again
//     (a sentence that was said, or that starts the way a recent one started, is
//     rolled back and written again; if nothing new is left, the passage ends)
//
//  Nothing is edited: the network is only asked to try again.
// ═══════════════════════════════════════════════════════════════════════════

import type { HeuristicKind } from "./useSimulacron";

type Weighted = [length: number, weight: number][];

// total sentences in a passage, opening included
const LENGTHS: Record<HeuristicKind, Weighted> = {
  go: [[2, 3], [3, 3], [4, 3], [5, 2], [6, 2]],
  do: [[2, 3], [3, 3], [4, 3], [5, 2], [6, 1]],
  want: [[2, 3], [3, 3], [4, 3], [5, 2], [6, 1]],
  hear: [[2, 4], [3, 3], [4, 2], [5, 1]],
  dream: [[4, 2], [5, 3], [6, 3], [7, 2]],
};

function weighted(list: Weighted, rnd: () => number): number {
  const total = list.reduce((a, [, w]) => a + w, 0);
  let r = rnd() * total;
  for (const [n, w] of list) {
    r -= w;
    if (r <= 0) return n;
  }
  return list[list.length - 1][0];
}

/**
 * How many sentences this passage will have, the opening included.
 * Never the same length twice running.
 */
export function pickLength(
  kind: HeuristicKind,
  openingSentences: number,
  maskOff: boolean,
  last: number,
  rnd: () => number = Math.random
): number {
  let n = weighted(LENGTHS[kind], rnd);
  if (n === last) n = weighted(LENGTHS[kind], rnd);
  if (maskOff && kind !== "dream" && rnd() < 0.4) n += 1 + (rnd() < 0.4 ? 1 : 0);
  return Math.min(8, Math.max(n, openingSentences));
}

const norm = (words: string[]) => words.join(" ").toLowerCase();
const startOf = (words: string[]) => words.slice(0, 3).join(" ").toLowerCase();

/** What the simulacron has said lately. */
export class SentenceMemory {
  private said: string[] = [];
  private starts: string[] = [];

  constructor(
    private readonly keepSentences = 24,
    private readonly keepStarts = 8
  ) {}

  /** True when a sentence repeats something recent, or starts the way a recent one did. */
  repeats(words: string[]): boolean {
    if (words.length === 0) return false;
    return this.said.includes(norm(words)) || (words.length > 3 && this.starts.includes(startOf(words)));
  }

  /** Remember a whole passage (sentences end with "."). */
  remember(tokens: string[]) {
    let cur: string[] = [];
    for (const t of tokens) {
      if (t === ".") {
        if (cur.length) {
          this.said.push(norm(cur));
          if (cur.length > 3) this.starts.push(startOf(cur));
        }
        cur = [];
      } else cur.push(t);
    }
    this.said = this.said.slice(-this.keepSentences);
    this.starts = this.starts.slice(-this.keepStarts);
  }
}
