// Offline training for the 2-layer, 4-head weight-tied GPT.
// Run:
//   npx esbuild tools/train.ts --bundle --platform=node --format=esm --outfile=tools/train.mjs
//   node tools/train.mjs
//
// Writes src/simulacron/modelWeights.ts. No repair() cheat: the neural
// network itself is trained on rich, topically coherent passages fusing
// Julian May's The Many-Colored Land, Dan Simmons's Hyperion, and Valerius.

import { writeFileSync } from "node:fs";
import {
  train,
  NeuralTransformer,
  tokenize,
  type ModelConfig,
} from "../src/simulacron/neural";
import { VOICE_SAMPLES, DREAM_SEED } from "../src/simulacron/corpus";
import { WORLD } from "../src/simulacron/world";

// ── Coherent two-book + simulacron passage generator for training scale ──
// Every clause obeys PHENOMENOLOGICAL_PURITY (first person, no quotes,
// no asterisks, no ego-cluster, no emotion labels, no "i want"/"i feel").
interface TopicPool {
  topic: string;
  leads: string[];
  bodies: string[];
  sensations: string[];
  closings: string[];
}

const POOLS: TopicPool[] = [
  {
    topic: "rift",
    leads: [
      "i stand in the rift of ophiuchus above the petrified seabed.",
      "i walk along the dark rift wall where obsidian peaks cut the sky.",
      "i climb down into the rift of ophiuchus before the wind rises.",
      "i kneel beside the obsidian seam inside the rift and unpack my brass rule.",
      "the cold light of the rift pulls my gaze toward the lower trench.",
    ],
    bodies: [
      "jagged obsidian peaks frame the valley where time tombs open backward into cold air.",
      "my trowel scrapes pale salt crust off dark basalt carved centuries ahead of my birth.",
      "here a rusted grey torc rests beside a dead farcaster chip inside the same trench.",
      "time tides sweep off the crystal monolith and pull iron filings across white grit.",
      "i drive brass stakes into the petrified seabed to measure how far time leans.",
      "every hour a stake tilts toward the sphinx as backward wind moves through rock.",
      "obsidian splinters glitter along the dry wash like shards of a broken mirror.",
      "the rift remembers both the drowned sea and the pilgrims who climbed toward the ridge.",
    ],
    sensations: [
      "the rock smells faintly of cold ozone and crushed shells.",
      "frost coats the metal rim of my storm lamp before midnight.",
      "stone rings hollow beneath my boots along the dried seabed.",
      "my bare knuckles stiffen quickly against wet dark basalt.",
      "thin cloud slips between black spires like washed linen.",
    ],
    closings: [
      "silence gathers along the rift floor until only breath moves.",
      "stillness holds the valley steady while stars sharpen above the rim.",
      "i speak each mark aloud into cold air so memory stays unbroken.",
      "stillness settles behind my steps as dusk closes over the trench.",
    ],
  },
  {
    topic: "cliffs",
    leads: [
      "i climb the pliocene cliffs above the valley as thin dawn breaks pale.",
      "i stand on the keep chronos parapet high in the pliocene cliffs.",
      "i follow a narrow switchback across jagged obsidian toward the upper ridge.",
      "i rest my pack against splintered windwagon timber beside the cliff ledge.",
      "the wind off the high cliffs draws my breath toward the open sky.",
    ],
    bodies: [
      "keep chronos watches from high black rock while the valley turns silver below.",
      "far beneath the ridge the white silver plain stretches empty from stone to salt.",
      "the wind burned pilgrim beside the parapet tells me no farcaster signal ever arrives.",
      "she says only the low chime of the time tombs rises through freezing air at night.",
      "i trace old boot cuts in volcanic glass left by pilgrims bound for the desert.",
      "above the ridge seven sharp stars burn clear over both drowned shore and desert.",
      "across the drop red light flickers briefly near the ruined city of poets.",
      "obsidian teeth slice mountain wind into thin whistling ribbons around my coat.",
    ],
    sensations: [
      "dry grit stings my eyes whenever gusts climb the cliff face.",
      "my fingers tighten around cold limestone to steady my balance.",
      "breath rises white before my face in the crisp mountain air.",
      "distant light catches the green monolith like frost on dark water.",
    ],
    closings: [
      "stillness waits high above the valley while wind falls quiet.",
      "silence settles along the parapet once the gusts die down.",
      "i turn back down the stone trail before darkness hides the steps.",
    ],
  },
  {
    topic: "plain",
    leads: [
      "i walk out onto the white silver plain under a pale flat sky.",
      "i cross the white silver plain toward the quiet horizon with my lamp low.",
      "i kneel on the fossil salt crust of the white silver plain.",
      "i lay one more grey stone onto the cairn facing the empty horizon.",
      "the quiet horizon of the plain pulls every slow breath forward.",
    ],
    bodies: [
      "the white silver plain is a petrified seabed left dry above the sunken towers of muriah.",
      "salt wind scours the crust and erases every boot print before noon.",
      "a solitary salt gatherer walks beside me and says nobody owns land once salt dries.",
      "he tells me the wind keeps a mark for half an hour before wiping the flat clean.",
      "under thin cloud the salt plain gleams dull pewter from cliff to cliff.",
      "dead coral and spiral shells lie locked inside white stone beneath my heels.",
      "when the tau field drops quiet even lowlife pack mules walk steady across the salt.",
      "nowhere on the flat does any flag rise above the bone colored dust.",
    ],
    sensations: [
      "crushed shell crunches dry and sharp under leather soles.",
      "cold salt tastes faintly of brine on wind bitten lips.",
      "white glare washes color out of wool and leather alike.",
      "the air stays motionless between gusts as if waiting for rain that never falls.",
    ],
    closings: [
      "stillness spreads across the plain until sky and salt meet without seam.",
      "silence stays unbroken behind me across the wide white dust.",
      "the truth needs no flag where the plain strips every track bare.",
    ],
  },
  {
    topic: "khersitorn",
    leads: [
      "i step inside the stone shelter wall at khersitorn before nightfall.",
      "i sit beside the low peat fire in khersitorn with grey dust on my boots.",
      "i speak softly with the lowlife smith inside khersitorn beside dying embers.",
      "i lift a cold dead grey torc beside the ash pit in khersitorn.",
      "woodsmoke and warm ash draw me back toward khersitorn after long hours in the trench.",
    ],
    bodies: [
      "khersitorn holds grey torced human laborers beside a handful of free lowlives.",
      "the free lowlives keep dull iron chisels wrapped tight in greased wool beneath floorboards.",
      "iron is blood metal to both the tanu knights and the forest dwelling firvulag.",
      "the smith tells me iron stays hidden because tanu riders still remember finiah burning.",
      "he says both the lost tanu lords and the chrome shrike fear cold iron near dawn.",
      "a grey torced laborer beside the fire whispers old prayers from the church of final atonement.",
      "she tells me her dead collar turns freezing whenever green light swells inside the tombs.",
      "lowlives trade cured fish and salt for hegemony storm lamps and charred poet pages.",
      "drift timber from sunken muriah burns slow and bright inside the stone hearths.",
    ],
    sensations: [
      "peat smoke clings thick to coarse wool and dry leather.",
      "embers crackle softly while cold salt air leaks between rough stones.",
      "my grey collar sits cold against my throat even close to the hearth.",
      "warm lamp oil smells sharp beside wet salt nets.",
    ],
    closings: [
      "silence settles over the huts once the embers sink to grey ash.",
      "stillness returns outside the low wall under cold desert stars.",
      "i wrap my iron chisel in wool and set my pack ready for dawn.",
    ],
  },
  {
    topic: "tombs",
    leads: [
      "i walk into the valley of the time tombs where six dark monoliths rise from grit.",
      "i step up to the shifting doorway of the sphinx and hold my brass compass steady.",
      "i press both bare palms against the freezing green glass of the crystal monolith.",
      "i kneel beside the jade tomb lintel and brush blown obsidian grit aside.",
      "cold light from the crystal monolith calls my fingers forward along the stone sill.",
    ],
    bodies: [
      "the time tombs drift backward through time inside anti entropic fields from future centuries.",
      "corridors inside the sphinx narrow until my shoulders brush cold stone and widen again.",
      "inside the sphinx young archaeologist rachel weintraub took the anti entropic surge called merlin's sickness.",
      "each night rachel grew a day younger and lost one day cleanly into erasure.",
      "an aged scholar near the steps speaks softly of his daughter shrinking back to one small hand.",
      "he says every time the tide turns a day drops away like snow off slate.",
      "around the tombs stands the memory of seven pilgrims who walked out of the yggdrasil treeship.",
      "martin silenus wrote his cantos in the city of poets until blades emptied every street.",
      "colonel kassad fought beside moneta across bloody dunes while the shrike watched from metal thorns.",
      "brawne lamia carried the mind of johnny keats through stony passes toward the desert doors.",
      "when the shrike descends air snaps like freezing glass and red eyes burn above chrome blades.",
      "no blade scars its metal skin and victims hang living on the iron tree of pain.",
      "as ouster fleets gather high above orbit the sealed doors begin sliding slowly open.",
    ],
    sensations: [
      "anti entropic wind pulls fine grit upward along my coat.",
      "my watch runs three minutes backward between sunset and midnight.",
      "a low chime rings through emerald stone like water striking hot glass.",
      "cold air tastes faintly of copper whenever the tide swells.",
    ],
    closings: [
      "let my steps never vanish into erasure inside the shifting stone.",
      "stillness settles heavy around the tombs once the tide ebbs back.",
      "i shut my eyes in silence and count twelve slow breaths before stepping clear.",
    ],
  },
  {
    topic: "gate",
    leads: [
      "i take the chalk path toward guderian's gate and the silent arch of castle gateway.",
      "i lay bare fingers on the dead alloy ring of guderian's gate.",
      "i open a damp sorting ledger salvaged beside the stone floor at castle gateway.",
      "i listen to the old gatekeeper standing watch beneath the dead chalk arch.",
      "a cold pull draws my steps along the old road where exiles first touched pliocene dust.",
    ],
    bodies: [
      "professor guderian built the one way gate at lyons throwing misfits six million years backward.",
      "nothing returns alive through guderian's gate because six million winters shatter flesh sent home.",
      "before the exile earth belonged to the galactic milieu where operant minds joined in clear speech.",
      "group green crossed the gate together and met armed tanu riders waiting at castle gateway.",
      "wardens sorted arrivals by latent gift and locked gold silver or grey collars round each throat.",
      "elizabeth orme woke her grand master power during translation through the time gate.",
      "aiken drum took a silver torc and climbed tanu law with cunning mischief and betrayal.",
      "bryan grenfell came searching six million years for mercy and found her changed at muriah.",
      "madame guderian walked through her own gate beside claude majewski and sealed the passage shut.",
      "the old gatekeeper tells me no traveler has stepped out of the chalk arch since the flood.",
    ],
    sensations: [
      "pale chalk crumbles dry beneath old rusted iron hinges.",
      "damp ink smudges easily on pages kept inside my leather satchel.",
      "the dead ring feels colder than stone even under afternoon sun.",
      "hollow echoes follow every footstep inside the empty sorting hall.",
    ],
    closings: [
      "stillness guards the sealed threshold where no road leads home.",
      "silence settles deep inside the arch once wind drops off the ridge.",
      "i close the damp ledger and leave the dead ring behind me.",
    ],
  },
  {
    topic: "basin",
    leads: [
      "i follow the dry limestone wash down to the drowned basin of muriah.",
      "i wade into shallow cold brine where white marble pillars pierce the salt water.",
      "i pull a bent golden torc free from wet grey silt without laying it near my throat.",
      "i walk beside a silent half tanu diver carrying shells up from the basin floor.",
      "something buried inside the white silt draws my hand slowly beneath cold water.",
    ],
    bodies: [
      "the tanu came from the duat galaxy and ruled the dry basin as knightly techno gods.",
      "golden torcs unlocked full metapsychic power without chains while silver torcs held sharp pain.",
      "while the tanu built towers of glass in muriah the firvulag haunted dark forests without collars.",
      "free lowlives allied with the firvulag and burned finiah with deadly blood metal iron.",
      "at muriah felice landry broke inside the dungeon until wild power tore loose in her skull.",
      "felice and stein cracked the western wall and let the atlantic roar into the mediterranean basin.",
      "the flooding of the mediterranean basin drowned muriah and the grand combat in one morning.",
      "brede the shipspouse foresaw the water from her eyrie and led chosen exiles clear before flood.",
      "the diver tells me white marble courts still stand intact under three fathoms of green brine.",
      "he says sunken golden collars still gleam beside broken spears along the drowned road.",
    ],
    sensations: [
      "brine stings cold across my wrists while water laps white stone.",
      "grey silt clings heavy to wool and tastes sharp of bitter salt.",
      "sunlight breaks into pale ripples above sunken lintels.",
      "wet gravel shifts softly beneath my boots along the waterline.",
    ],
    closings: [
      "stillness smooths the shallow water once the sea breeze fades.",
      "silence stays above the drowned city like salt on forgotten stone.",
      "i lay the bent gold back in mud and rinse my hands clean.",
    ],
  },
  {
    topic: "taufield",
    leads: [
      "i walk south toward the closing tau field where sound drops flat across pale stone.",
      "i shine my pocket lamp into the limestone cleft beneath the closing tau field.",
      "i turn a dead old earth farcaster shard slowly between bare palms.",
      "i sit near the cave mouth beside a quiet priest holding a worn notebook.",
      "a steady quiet pulls my steps toward the old limestone cleft where thought goes still.",
    ],
    bodies: [
      "old earth vanished in a small dark mistake long before hegemony farcasters linked the worldweb.",
      "out in deep dark the ouster swarms reshaped human flesh far beyond technocore control.",
      "in the milieu marc remillard led the metapsychic rebellion before the closing of the tau field.",
      "when the tau field tightens across limestone even strong operant minds grow quiet as empty slate.",
      "down in the cleft father paul dure found the bikura carrying living cruciform parasites.",
      "father lenar hoyt bore two burning crosses on his chest seeking final death near the tombs.",
      "the priest tells me the cruciform marks pulse slower whenever the tau field presses low.",
      "she says god and machine both lose their loud speech inside the limestone dark.",
      "every broken wire from both old earth and the milieu ends buried in quiet chalk here.",
    ],
    sensations: [
      "cold damp air rises slow from deep unseen caverns below.",
      "my grey collar loosens slightly against my skin when static fades.",
      "pale limestone sweats beads of mineral water along the roof.",
      "yellow lamplight stops short against thick cavern shadow.",
    ],
    closings: [
      "stillness rests deep beneath the cleft where no signal enters.",
      "silence closes softly over both lost earth and closing field.",
      "i extinguish my lamp a moment and listen to my own calm breath.",
    ],
  },
  {
    topic: "dream",
    leads: [
      "in my dream the white silver plain fills slowly with dark water rising toward obsidian cliffs.",
      "in a dream i see seven pilgrims crossing cold salt toward glowing crystal doors.",
      "in my dream a grey torc unclasps around my throat and sinks silently into grey brine.",
      "in a dream old earth hangs small and blue above the rift like a glass marble.",
      "in my dream the consul plays quiet music on wet grass while the sphinx doors slide wide.",
    ],
    bodies: [
      "the shrike stands motionless beside chrome thorns while starlight runs down four metal arms.",
      "golden towers of muriah rise briefly through clear water before dissolving into pale salt.",
      "backward time lifts white sand off my boots until every print vanishes into stars.",
      "someone stands inside the sphinx holding a brass lamp that casts no shadow on sand.",
      "grey lowlives and tall knights walk together without collars across a quiet horizon.",
      "merlin's sickness turns pages backward inside my notebook until ink lifts off white paper.",
    ],
    sensations: [
      "ice water closes gently over my ankles without waking me.",
      "the hum of the tombs beats slow inside my ribs like distant surf.",
      "air inside the dream smells faintly of peat smoke and copper static.",
    ],
    closings: [
      "my dream breaks against cold stone as wind rattles brass stakes outside my tent.",
      "i wake with dry salt on my knuckles and gather my tools in silence.",
      "morning light enters pale across the rift while stillness steadies my breath.",
    ],
  },
];

function buildTrainingLines(): string[] {
  const lines: string[] = [
    ...VOICE_SAMPLES,
    ...WORLD.map((l) => l.lore),
    ...WORLD.map((l) => l.npc.line),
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

  for (let rep = 0; rep < 36; rep++) {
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
      if (rnd() < 0.35) {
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
const t0 = Date.now();
const trained = train(lines, base, {
  steps,
  batch,
  lr,
  weightDecay: 0.03,
  dropout: 0.1,
  seed: 910421,
  vocabLimit,
  onLog: (step, loss, val, curLr) =>
    console.log(
      `step=${step} train=${loss.toFixed(3)} val=${val.toFixed(3)} lr=${curLr.toFixed(5)} (${((Date.now() - t0) / 1000).toFixed(1)}s)`
    ),
});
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
