// ═══════════════════════════════════════════════════════════════════════════
//  THE PLATES — what the simulacron produces.
//
//  Ten painted plates. Nine are places in the world; the tenth only appears
//  in dreams. Hotspot coordinates are percentages of the painting itself, so
//  they stay glued to the right objects at any screen size.
// ═══════════════════════════════════════════════════════════════════════════

import rift from "../assets/art/rift.jpg";
import cliff from "../assets/art/cliff.jpg";
import plain from "../assets/art/plain.jpg";
import khersitorn from "../assets/art/khersitorn.jpg";
import tombs from "../assets/art/tombs.jpg";
import gate from "../assets/art/gate.jpg";
import basin from "../assets/art/basin.jpg";
import taufield from "../assets/art/taufield.jpg";
import shrike from "../assets/art/shrike.jpg";
import dream from "../assets/art/dream.jpg";
import treeshipImg from "../assets/art/treeship.jpg";
import farcasterImg from "../assets/art/farcaster.jpg";
import poetsImg from "../assets/art/poets.jpg";
import benaresImg from "../assets/art/benares.jpg";
import grassImg from "../assets/art/grass.jpg";
import teslaImg from "../assets/art/tesla.jpg";
import muriahImg from "../assets/art/muriah.jpg";
import finiahImg from "../assets/art/finiah.jpg";
import manycoloredImg from "../assets/art/manycolored.jpg";
import rhoneImg from "../assets/art/rhone.jpg";

export type PlateId =
  | "rift"
  | "cliff"
  | "plain"
  | "khersitorn"
  | "tombs"
  | "gate"
  | "basin"
  | "taufield"
  | "tree"
  | "dream"
  | "treeship"
  | "farcaster"
  | "poets"
  | "benares"
  | "grass"
  | "tesla"
  | "muriah"
  | "finiah"
  | "manycolored"
  | "rhone";

export type BookId = 0 | 1 | 2;

export interface Plate {
  id: PlateId;
  numeral: string;
  title: string;
  caption: string;
  hint: string;
  src: string;
  aspect: number;
  book: BookId;
}

export const PLATES: Plate[] = [
  {
    id: "rift",
    numeral: "I",
    title: "The Rift of Ophiuchus-Prime",
    caption:
      "Obsidian peaks, a petrified seabed, and a seam of cold light running backward through the rock.",
    hint: "Wake. This is where the dream ends.",
    src: rift,
    aspect: 1440 / 810,
    book: 0,
  },
  {
    id: "cliff",
    numeral: "II",
    title: "The Pliocene Cliffs",
    caption:
      "Keep Chronos on its ledge above a river of cloud. The wind carries no signal, only the chime of the tombs below.",
    hint: "Climb north-west from the Rift.",
    src: cliff,
    aspect: 1.5,
    book: 2,
  },
  {
    id: "plain",
    numeral: "III",
    title: "The White Silver Plain",
    caption:
      "Salt to the horizon. The wind keeps a footprint for half an hour and then wipes the flat clean.",
    hint: "Walk east from the Rift.",
    src: plain,
    aspect: 1.5,
    book: 0,
  },
  {
    id: "khersitorn",
    numeral: "IV",
    title: "Khersitorn",
    caption:
      "Grey collars, wrapped iron, peat smoke, and the red mouth of a forge on the shore of a vanished sea.",
    hint: "Follow the smoke north-east.",
    src: khersitorn,
    aspect: 1.5,
    book: 1,
  },
  {
    id: "tombs",
    numeral: "V",
    title: "The Valley of the Time Tombs",
    caption:
      "The Sphinx, the Crystal Monolith, the Jade Tomb and the Obelisk. Doors opening backward through time.",
    hint: "Go north from the Rift.",
    src: tombs,
    aspect: 1.5,
    book: 2,
  },
  {
    id: "gate",
    numeral: "VI",
    title: "Guderian's Gate",
    caption:
      "A dead ring in white chalk above a river six million years from home. Nothing returns through it.",
    hint: "Find the road past the Cliffs.",
    src: gate,
    aspect: 1.5,
    book: 1,
  },
  {
    id: "basin",
    numeral: "VII",
    title: "Drowned Muriah",
    caption:
      "White pillars knee-deep in clear water, a bent golden torc in the silt, and a diver who does not look up.",
    hint: "Wade south, past the Plain.",
    src: basin,
    aspect: 1.5,
    book: 1,
  },
  {
    id: "taufield",
    numeral: "VIII",
    title: "The Cleft Under the Tau-Field",
    caption:
      "A cross fused into limestone, a priest with a lamp, and a silence that takes the words first.",
    hint: "Go down into the dark, south-west.",
    src: taufield,
    aspect: 1.5,
    book: 0,
  },
  {
    id: "tree",
    numeral: "IX",
    title: "The Tree of Pain",
    caption:
      "Chrome thorns, a red dusk, and the Shrike, who never needs to move because everything arrives.",
    hint: "Beyond the Time Tombs. Only if you dare.",
    src: shrike,
    aspect: 1.5,
    book: 2,
  },
  {
    id: "dream",
    numeral: "X",
    title: "Muriah, Rising",
    caption:
      "The golden city as it was, seen through clear water. It will not hold its shape for long.",
    hint: "Sleep. The simulacron dreams in gold.",
    src: dream,
    aspect: 1.5,
    book: 1,
  },
  {
    id: "treeship",
    numeral: "XI",
    title: "The Treeship Yggdrasill",
    caption:
      "A living tree sails between the stars on sails of crystal, and a Templar keeps the lanterns lit.",
    hint: "Beyond the Farcaster Hall, among the first branches.",
    src: treeshipImg,
    aspect: 1.5,
    book: 2,
  },
  {
    id: "farcaster",
    numeral: "XII",
    title: "The Farcaster Hall",
    caption:
      "Every door a different sky. One step and the sea is warm; two and it snows.",
    hint: "Past the barge, in the hall of doors.",
    src: farcasterImg,
    aspect: 1.5,
    book: 2,
  },
  {
    id: "poets",
    numeral: "XIII",
    title: "The City of Poets",
    caption:
      "Ivy on the statues, pages on the stones, and a green tomb burning on the horizon.",
    hint: "Over the cliffs and into the ruins.",
    src: poetsImg,
    aspect: 1.5,
    book: 2,
  },
  {
    id: "benares",
    numeral: "XIV",
    title: "The Barge Benares",
    caption:
      "Two river mantas draw the old barge up the Hoolie into the sunset.",
    hint: "Up the river from the doors.",
    src: benaresImg,
    aspect: 1.5,
    book: 2,
  },
  {
    id: "grass",
    numeral: "XV",
    title: "The Sea of Grass",
    caption:
      "The windwagon runs before the storm across grass that moves like water.",
    hint: "Beyond the barge, the plain with no end.",
    src: grassImg,
    aspect: 1.5,
    book: 2,
  },
  {
    id: "tesla",
    numeral: "XVI",
    title: "The Tesla Grove",
    caption:
      "Trees that gather the storm and hand it back. Behind them, a cave.",
    hint: "Down in the dark below the cleft.",
    src: teslaImg,
    aspect: 1.5,
    book: 2,
  },
  {
    id: "muriah",
    numeral: "XVII",
    title: "Muriah, the Golden City",
    caption:
      "White towers, golden banners, a knight on a clawed mount. Everything shines on obedience.",
    hint: "South of the Rift, at the edge of the white plain.",
    src: muriahImg,
    aspect: 1.5,
    book: 1,
  },
  {
    id: "finiah",
    numeral: "XVIII",
    title: "Finiah Burning",
    caption:
      "The barium city on the Proto-Rhine, one day before the Truce. The night is orange.",
    hint: "Follow Khersitorn's smoke east.",
    src: finiahImg,
    aspect: 1.5,
    book: 1,
  },
  {
    id: "manycolored",
    numeral: "XIX",
    title: "The Many-Colored Land",
    caption:
      "Mammoths, deer, snow peaks and a balloon, in every color the world has.",
    hint: "South of the Gate, down through the meadows.",
    src: manycoloredImg,
    aspect: 1.5,
    book: 1,
  },
  {
    id: "rhone",
    numeral: "XX",
    title: "The Rhône Rapids",
    caption:
      "A bubble boat on a river tilted one in five.",
    hint: "Down the gorge below the Gate.",
    src: rhoneImg,
    aspect: 1.5,
    book: 1,
  },
];

export const PLATE_BY_ID = Object.fromEntries(PLATES.map((p) => [p.id, p])) as Record<
  PlateId,
  Plate
>;

// ── Book identity ──────────────────────────────────────────────────────────
export const BOOK_META: Record<
  BookId,
  { label: string; short: string; color: string; soft: string }
> = {
  1: {
    label: "Book I · The Many-Colored Land",
    short: "I · Many-Colored Land",
    color: "#e2b95f",
    soft: "rgba(226,185,95,0.14)",
  },
  2: {
    label: "Book II · Hyperion",
    short: "II · Hyperion",
    color: "#74d6bd",
    soft: "rgba(116,214,189,0.14)",
  },
  0: {
    label: "Where both books meet",
    short: "Convergence",
    color: "#b4c0e0",
    soft: "rgba(180,192,224,0.14)",
  },
};

// ── Stage: hotspots + weather per location ─────────────────────────────────
export type FX =
  | "motes"
  | "wind"
  | "salt"
  | "embers"
  | "backward"
  | "mist"
  | "bubbles"
  | "drips"
  | "redsparks"
  | "gold"
  | "bluesparks"
  | "petals"
  | "foam";

export interface Hotspot {
  x: number; // % of painting width
  y: number; // % of painting height
}

export interface StageConfig {
  plate: PlateId;
  relics: Record<string, Hotspot>;
  npc: Hotspot;
  fx: FX;
  tide?: boolean;
}

export const STAGE: Record<string, StageConfig> = {
  rift: {
    plate: "rift",
    fx: "motes",
    tide: true,
    relics: {
      "ammonite": { x: 18, y: 73 },
      "rib-bones": { x: 56, y: 66 },
      "obsidian-seam": { x: 46, y: 69 },
      "survey-stake": { x: 29, y: 60 },
      "shrike-shadow": { x: 35, y: 81 },
    },
    npc: { x: 28, y: 40 },
  },
  cliff: {
    plate: "cliff",
    fx: "wind",
    relics: {
      "chronos-keep": { x: 58, y: 15 },
      "valley-lights": { x: 35, y: 68 },
      "chronos-parapet": { x: 89, y: 52 },
      "windwagon-spar": { x: 84, y: 71 },
    },
    npc: { x: 94, y: 32 },
  },
  plain: {
    plate: "plain",
    fx: "salt",
    relics: {
      "honeycomb-coral": { x: 40, y: 77 },
      "mirror-sun": { x: 62, y: 28 },
      "salt-crust": { x: 16, y: 74 },
      "horizon-cairn": { x: 20, y: 39 },
    },
    npc: { x: 42, y: 24 },
  },
  khersitorn: {
    plate: "khersitorn",
    fx: "embers",
    relics: {
      "far-beasts": { x: 58, y: 18 },
      "pelt-bundle": { x: 89, y: 88 },
      "hidden-iron": { x: 84, y: 57 },
      "grey-collar": { x: 37, y: 61 },
      "poet-folio": { x: 40, y: 31 },
    },
    npc: { x: 93, y: 40 },
  },
  tombs: {
    plate: "tombs",
    fx: "backward",
    tide: true,
    relics: {
      "obelisk": { x: 65, y: 42 },
      "stone-bridge": { x: 57, y: 56 },
      "sphinx-corridor": { x: 40, y: 38 },
      "crystal-monolith": { x: 54, y: 19 },
      "jade-tomb": { x: 80, y: 44 },
    },
    npc: { x: 22, y: 73 },
  },
  gate: {
    plate: "gate",
    fx: "mist",
    relics: {
      "cliff-statue": { x: 58, y: 40 },
      "river-glint": { x: 40, y: 50 },
      "gate-arch": { x: 71, y: 27 },
      "gateway-ledger": { x: 55, y: 62 },
    },
    npc: { x: 81, y: 69 },
  },
  basin: {
    plate: "basin",
    fx: "bubbles",
    relics: {
      "mosaic-knight": { x: 86, y: 22 },
      "far-towers": { x: 57, y: 13 },
      "sunken-gold": { x: 69, y: 71 },
      "firvulag-banner": { x: 84, y: 80 },
    },
    npc: { x: 23, y: 52 },
  },
  taufield: {
    plate: "taufield",
    fx: "drips",
    relics: {
      "ruined-bridge": { x: 33, y: 38 },
      "lamp-falls": { x: 38, y: 24 },
      "cruciform-mark": { x: 76, y: 33 },
      "old-earth-core": { x: 82, y: 76 },
    },
    npc: { x: 22, y: 54 },
  },
  tree: {
    plate: "tree",
    fx: "redsparks",
    relics: {
      "shrike-palace": { x: 53, y: 60 },
      "red-sun": { x: 68, y: 48 },
      "shrike-still": { x: 28, y: 42 },
      "iron-tree": { x: 76, y: 34 },
      "thorn-shard": { x: 33, y: 86 },
    },
    npc: { x: 62, y: 14 },
  },
  treeship: {
    plate: "treeship",
    fx: "gold",
    relics: {
      "crystal-canopy": { x: 53, y: 28 },
      "heartwood-door": { x: 21, y: 60 },
      "blue-world": { x: 73, y: 50 },
      "drifting-galaxy": { x: 33, y: 86 },
    },
    npc: { x: 14, y: 33 },
  },
  farcaster: {
    plate: "farcaster",
    fx: "mist",
    relics: {
      "beach-portal": { x: 12, y: 42 },
      "snow-portal": { x: 43, y: 33 },
      "city-portal": { x: 61, y: 33 },
      "forest-portal": { x: 72, y: 35 },
      "hegemony-banner": { x: 35, y: 21 },
    },
    npc: { x: 19, y: 58 },
  },
  poets: {
    plate: "poets",
    fx: "redsparks",
    relics: {
      "poet-statue": { x: 46, y: 26 },
      "red-banner": { x: 40, y: 34 },
      "scattered-pages": { x: 22, y: 80 },
      "dry-fountain": { x: 80, y: 46 },
      "loose-page": { x: 57, y: 56 },
    },
    npc: { x: 32, y: 66 },
  },
  benares: {
    plate: "benares",
    fx: "mist",
    relics: {
      "patchwork-sail": { x: 21, y: 22 },
      "barge-lanterns": { x: 12, y: 52 },
      "river-manta": { x: 55, y: 44 },
      "sun-path": { x: 69, y: 24 },
    },
    npc: { x: 42, y: 48 },
  },
  grass: {
    plate: "grass",
    fx: "wind",
    relics: {
      "windwagon-sails": { x: 31, y: 26 },
      "iron-wheel": { x: 24, y: 56 },
      "grass-waves": { x: 46, y: 70 },
      "bridle-peaks": { x: 66, y: 36 },
    },
    npc: { x: 11, y: 34 },
  },
  tesla: {
    plate: "tesla",
    fx: "bluesparks",
    relics: {
      "tesla-tree": { x: 15, y: 38 },
      "branch-lightning": { x: 37, y: 22 },
      "cave-tombs": { x: 76, y: 55 },
      "glowing-stream": { x: 60, y: 86 },
    },
    npc: { x: 23, y: 72 },
  },
  muriah: {
    plate: "muriah",
    fx: "gold",
    relics: {
      "tanu-banner": { x: 44, y: 36 },
      "golden-palace": { x: 60, y: 22 },
      "chaliko-claws": { x: 32, y: 85 },
      "palace-guard": { x: 66, y: 71 },
    },
    npc: { x: 22, y: 27 },
  },
  finiah: {
    plate: "finiah",
    fx: "embers",
    relics: {
      "obsidian-ogre": { x: 78, y: 27 },
      "city-banner": { x: 84, y: 48 },
      "assault-ladders": { x: 66, y: 58 },
      "burning-tower": { x: 42, y: 31 },
    },
    npc: { x: 27, y: 68 },
  },
  manycolored: {
    plate: "manycolored",
    fx: "petals",
    relics: {
      "mammoth-herd": { x: 18, y: 50 },
      "red-balloon": { x: 71, y: 12 },
      "deer-herd": { x: 64, y: 72 },
      "wildflowers": { x: 42, y: 88 },
      "orange-butterfly": { x: 15, y: 75 },
    },
    npc: { x: 17, y: 16 },
  },
  rhone: {
    plate: "rhone",
    fx: "foam",
    relics: {
      "bubble-boat": { x: 36, y: 82 },
      "gorge-falls": { x: 44, y: 43 },
      "light-shafts": { x: 62, y: 16 },
      "foam-pocket": { x: 58, y: 61 },
    },
    npc: { x: 42, y: 70 },
  },
};

// ── The painting follows the words ─────────────────────────────────────────
// As the simulacron speaks, the latest place it names becomes the image.
const SCENE_WORDS: [RegExp, PlateId][] = [
  [/treeship|yggdrasill?|templar|canopy|\berg\b/g, "treeship"],
  [/farcaster|portal|worldweb|hegemony/g, "farcaster"],
  [/city of poets|cantos|manuscript|silenus|ivy/g, "poets"],
  [/barge|manta|hoolie|benares/g, "benares"],
  [/windwagon|sea of grass|bridle range/g, "grass"],
  [/tesla|lightning|electric/g, "tesla"],
  [/finiah|burning|flames?|ladders|obsidian armou?r|ogre/g, "finiah"],
  [/many colou?red|meadow|wildflower|mammoth|balloon/g, "manycolored"],
  [/rhone|rapids|gorge|bubble boat/g, "rhone"],
  [/muriah|chaliko|golden dome|causeway|banners?\b/g, "muriah"],
  [/shrike|thorns?\b|tree of pain|chrome|blades?\b/g, "tree"],
  [/golden towers|towers of (?:glass|muriah)|knights?\b|golden collars?/g, "dream"],
  [/basin|brine|drowned|marble|diver|shallows?|fathoms?/g, "basin"],
  [/\bgate\b|chalk|guderian|farcaster|exile/g, "gate"],
  [/tombs?\b|sphinx|monolith|jade|obelisk|pilgrims?\b|crystal|anti entropic/g, "tombs"],
  [/tau field|cruciform|cleft|limestone|priest|cavern|\bcave\b|bikura/g, "taufield"],
  [/\bplain\b|\bsalt\b|horizon|cairn/g, "plain"],
  [/cliffs?\b|keep chronos|parapet|windwagon|ledge|city of poets/g, "cliff"],
  [/khersitorn|forge|smith\b|lowlife|lowlives|grey torc|laborers?\b|peat/g, "khersitorn"],
  [/\brift\b|obsidian|\bseam\b|seabed|trench|basalt|ophiuchus/g, "rift"],
];

/** Which plate does the most recent stretch of text point at? */
export function lastScene(text: string, window = 220): PlateId | null {
  const t = text.toLowerCase().slice(-window);
  let best: PlateId | null = null;
  let bestIdx = -1;
  for (const [re, id] of SCENE_WORDS) {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    let last = -1;
    while ((m = re.exec(t))) last = m.index;
    if (last > bestIdx) {
      bestIdx = last;
      best = id;
    }
  }
  return best;
}
