// One-shot passage sampler for before/after comparisons. Not part of the site.
// Run:
//   npx esbuild tools/sample.ts --bundle --platform=node --format=esm --outfile=tools/sample.mjs
//   node tools/sample.mjs            → prints two passages (seeds 42, 777)
import { TinyTransformer } from "../src/simulacron/tinyTransformer";
import { makeAccept, makeGate, topicsFor } from "../src/simulacron/fluency";
import { byId } from "../src/simulacron/world";
import { PHRASES } from "../src/simulacron/scenes";

const loc = byId["khersitorn"];
if (!loc) throw new Error("khersitorn not found");
const topics = topicsFor(loc.id, false, "", 1);
const model = new TinyTransformer();
const opening = PHRASES[loc.id]?.arrive[0] ?? "";

for (const seed of [42, 777]) {
  const onTopic = makeAccept(loc.id, topics, false);
  const res = model.generate("", {
    seed,
    maxSentences: 8,
    targetSentences: 5,
    contentAnchor: loc.seed,
    opening,
    gate: makeGate(loc.id, topics, false),
    accept: (w) => onTopic(w),
    maxRetries: 8,
    stopOnFail: true,
  });
  console.log(`--- seed ${seed} ---`);
  console.log(res.tokens.join(" "));
  console.log();
}
