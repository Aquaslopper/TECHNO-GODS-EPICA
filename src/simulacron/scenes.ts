// ═══════════════════════════════════════════════════════════════════════════
//  SCENES — the authored phrasing the simulacron uses to open each passage.
//
//  Everything here obeys PHENOMENOLOGICAL_PURITY: first person, no quotes,
//  no asterisks, no bracketed words, no ego-cluster tokens, no "i want" or
//  "i feel". The neural network continues every opening token by token.
//
//  `arrive`     what i see the moment i get there (matches the painted plate)
//  `walk`       how i travel toward the place
//  `from`       how i name the place i am leaving
//  `extraLines` more voices for HEARING_SOMEONE (absorbed, never quoted)
// ═══════════════════════════════════════════════════════════════════════════

import { EXTRA_PHRASES } from "./scenesExtra";

export interface ScenePhrases {
  at: string;
  from: string;
  walk: string;
  arrive: string[];
  extraLines: string[];
}

// What was chosen when. A plain random pick from two or three authored lines
// repeats itself all the time, so choose among the lines used longest ago.
const lastUsed = new Map<unknown, number>();
let useTick = 0;

export function pick<T>(arr: readonly T[]): T {
  if (arr.length <= 1) return arr[0];
  const byAge = [...arr].sort((a, b) => (lastUsed.get(a) ?? -1) - (lastUsed.get(b) ?? -1));
  const oldest = byAge.slice(0, Math.max(1, Math.ceil(arr.length / 2)));
  const choice = oldest[Math.floor(Math.random() * oldest.length)];
  lastUsed.set(choice, ++useTick);
  return choice;
}

const BASE_PHRASES: Record<string, ScenePhrases> = {
  rift: {
    at: "the rift of ophiuchus",
    from: "the rift",
    walk: "climb down into the rift of ophiuchus",
    arrive: [
      "here jagged obsidian peaks close in on both sides and a thin seam of cold light runs through the black glass toward the petrified seabed",
      "far down the trench pale monuments stand in the mist and a great moon hangs over the dry seabed",
      "salt crust and fossil shells lie scattered across the cracked floor and the cold light of the seam pulls my gaze toward the lower trench",
    ],
    extraLines: [
      "the seam hums low and says the shells here were alive when the sea was deep and the tombs were already waiting under them.",
      "the hum climbs through the black glass and tells me the light in the crack is not light at all but a day arriving early.",
    ],
  },
  cliff: {
    at: "the pliocene cliffs",
    from: "the cliffs",
    walk: "climb the switchbacks toward the high ledge of the pliocene cliffs",
    arrive: [
      "at the top chronos keep sits small and lit on its narrow ledge and below the drop a silver river of cloud fills the whole valley",
      "the wind finds me at the parapet and green light moves across the sky over the mountains while old timber creaks beside my hand",
      "far below a thin river of moonlight runs through the mist and the stars above the ridge burn sharp and close",
    ],
    extraLines: [
      "the pilgrim at the lantern says the windwagons stopped running the winter the tombs began to warm and nobody has climbed up since but me and the wind.",
      "he says the keep keeps its candles lit for travelers who are not coming and he does not mind because the light is company enough.",
    ],
  },
  plain: {
    at: "the white silver plain",
    from: "the silver plain",
    walk: "walk out onto the white silver plain",
    arrive: [
      "salt stretches flat to the horizon under a pale sky and a small grey cairn stands beside my boots",
      "the whole plain glows pewter and rose under the low sun and my breath is the only moving thing",
      "a thin crust of salt breaks under every step and fossil shells shine through it like coins",
    ],
    extraLines: [
      "the salt gatherer says the sea left in one season and took its noise with it and what remains is this long white patience.",
      "he tells me his mule knows the way across better than any compass and that the plain forgives anyone who walks slowly.",
    ],
  },
  khersitorn: {
    at: "khersitorn",
    from: "khersitorn",
    walk: "follow the smoke along the shore toward khersitorn",
    arrive: [
      "firelight spills across wet mud and grey torced laborers carry packs past drying nets while a forge glows red under the eaves",
      "the smell of peat smoke and fish lies over the settlement and the white ribs of a drift timber hull lean on the tide line",
      "great beasts walk the far shore at sunset and a smith hammers iron in a lit doorway while the laborers pass without looking up",
    ],
    extraLines: [
      "the smith says every collar here is only cold grey habit and every man who wears one knows the way out of it and is waiting for a better night.",
      "she tells me the laborers sing under their breath while they work because the lords cannot hear what is never spoken aloud.",
    ],
  },
  tombs: {
    at: "the valley of the time tombs",
    from: "the time tombs",
    walk: "follow the pilgrim trail down into the valley of the time tombs",
    arrive: [
      "the sphinx lifts its stone wings against the sunset and the crystal monolith burns green above the sand while backward wind drags dust past my ankles",
      "six monuments stand across the valley and the jade tomb shows a doorway that will not hold still",
      "pilgrims walk the trail ahead of me and the obelisk throws a long shadow that points toward the past",
    ],
    extraLines: [
      "the scholar says the sphinx took his daughter's days one by one and gave her nothing back but a smaller hand to hold.",
      "he tells me the tide goes out before it comes in and that every pilgrim learns which of the two they are standing in.",
    ],
  },
  gate: {
    at: "guderian's gate",
    from: "the gate",
    walk: "follow the old stone stair up to guderian's gate",
    arrive: [
      "the great ring stands dark in the white cliff and the pliocene river valley opens green and enormous below its stair",
      "a lantern burns at the stone steps and the silent arch holds only grey sky where the road home should be",
      "forest and river run to a far line of mountains and the ring above me gives off no light at all",
    ],
    extraLines: [
      "the gatekeeper says the ring went cold the week the last exile came through and he keeps the lantern lit for habit and for company.",
      "he tells me nobody asks him about the future any more and that he prefers it that way.",
    ],
  },
  basin: {
    at: "the drowned basin of muriah",
    from: "the drowned basin",
    walk: "wade out into the shallow water of the drowned basin of muriah",
    arrive: [
      "white marble columns stand knee deep in clear green water and the far towers of the old city shine through the haze",
      "a bent golden torc lies half buried in grey silt beside my boot and the low sun makes the whole shallows glitter",
      "arches and broken statues rise from the sea floor and a quiet diver bends over the water with a basket of shells",
    ],
    extraLines: [
      "the diver says the knights left their gold where it fell and the sea has been counting it ever since.",
      "he tells me the white steps run down three fathoms to a court where nothing is spoken and nothing is disturbed.",
    ],
  },
  taufield: {
    at: "the limestone cleft under the closing tau field",
    from: "the tau field",
    walk: "go down into the limestone cleft under the closing tau field",
    arrive: [
      "a pale cross lies fused into the cave wall above my lamp and water falls in a long white thread outside the mouth of the cleft",
      "stalactites drip slowly over the dark and a priest sits at the cave mouth with his notebook open on his knee",
      "dead glass and old circuitry lie scattered in the mud and the whole cavern holds its breath around the lamp",
    ],
    extraLines: [
      "the priest says the cross on the wall was here before any of us and will be here after the last of us has stopped asking what it means.",
      "he tells me the static presses hardest at night and that he has learned to pray without words because words are the first thing it takes.",
    ],
  },
  tree: {
    at: "the tree of pain",
    from: "the tree of pain",
    walk: "cross the black rock toward the tree of pain",
    arrive: [
      "the shrike stands motionless among chrome thorns while the red sun sinks behind the ruined towers",
      "the iron tree rises over me with thousands of blades bright in the dusk and no bird sits in its branches",
      "red light runs down the long steel arms of the shrike and the whole valley holds still",
    ],
    extraLines: [
      "the thorns whisper that every pilgrim reaches this black rock sooner or later and that the tree has never once gone looking for anyone.",
      "the thorns say the shrike does not hunt and does not wait and is simply already there at the end of every road.",
    ],
  },
};

export const PHRASES: Record<string, ScenePhrases> = { ...BASE_PHRASES, ...EXTRA_PHRASES };

export const DREAM_OPENINGS: string[] = [
  "in a dream i see dark water rising across the white silver plain toward the obsidian cliffs while crystal doors open inside the rift.",
  "in my dream the golden towers of muriah rise through clear water and tall knights in golden collars stand in the light without a sound.",
  "in a dream i walk beside seven pilgrims across cold salt toward green glass doors and the shrike waits under a red sun.",
  "in my dream the grey collar opens around my throat and sinks into bright water while the gate stands wide in the chalk.",
  "in a dream old earth hangs small and blue above the rift like a glass bead and every footprint behind me fills with stars.",
];

export const DO_TEMPLATES: ((label: string, action: string, at: string) => string)[] = [
  (label, action, at) =>
    `i kneel beside ${label} at ${at} and ${action} with slow steady hands.`,
  (label, action, at) =>
    `at ${at} i set my lamp down beside ${label} and ${action} while the cold air holds still.`,
  (label, action, at) =>
    `i step close to ${label} and ${action} and the whole of ${at} goes quiet around my hands.`,
];

export const WANT_TEMPLATES: ((label: string, at: string) => string)[] = [
  (label, at) =>
    `a slow pull draws my hand toward ${label} at ${at} and my fingers close on whatever the place will give me.`,
  (label) =>
    `something in the stone calls me toward ${label} and i press my palm to it until the cold reaches my wrist.`,
  (label, at) =>
    `my hand finds ${label} without asking and i hold still beside it in the pale light of ${at}.`,
];
