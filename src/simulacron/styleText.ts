// The style pool parser — pure text handling shared by both halves of the
// machine: the browser (fluency.ts, via Vite raw imports) and the offline
// trainer (tools/train.ts, via node:fs). No import.meta, no fs in here, so
// both bundlers can carry it.
//
// The .md files in src/simulacron/styles/ are pure prose: paragraphs of a
// real Simulacron run. There is nothing to skip, filter or repair — a file
// is added, never edited.

/** One cleaned paragraph per entry, in file order. */
export function styleParagraphs(text: string): string[] {
  return text
    .split(/\r?\n/)
    .join("\n")
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** Every sentence in the text — the unit the mood travels in. */
export function styleSentences(text: string): string[] {
  const out: string[] = [];
  for (const p of styleParagraphs(text)) {
    for (const s of p.split(/(?<=[.!?])\s+/)) {
      const t = s.trim();
      if (t) out.push(t);
    }
  }
  return out;
}
