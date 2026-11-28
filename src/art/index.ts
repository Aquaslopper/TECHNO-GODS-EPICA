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
  | "dream";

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
  | "gold";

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
      "chronos-parapet": { x: 89, y: 52 },
      "windwagon-spar": { x: 84, y: 71 },
    },
    npc: { x: 94, y: 32 },
  },
  plain: {
    plate: "plain",
    fx: "salt",
    relics: {
      "salt-crust": { x: 16, y: 74 },
      "horizon-cairn": { x: 20, y: 39 },
    },
    npc: { x: 42, y: 24 },
  },
  khersitorn: {
    plate: "khersitorn",
    fx: "embers",
    relics: {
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
      "gate-arch": { x: 71, y: 27 },
      "gateway-ledger": { x: 55, y: 62 },
    },
    npc: { x: 81, y: 69 },
  },
  basin: {
    plate: "basin",
    fx: "bubbles",
    relics: {
      "sunken-gold": { x: 69, y: 71 },
      "firvulag-banner": { x: 84, y: 80 },
    },
    npc: { x: 23, y: 52 },
  },
  taufield: {
    plate: "taufield",
    fx: "drips",
    relics: {
      "cruciform-mark": { x: 76, y: 33 },
      "old-earth-core": { x: 82, y: 76 },
    },
    npc: { x: 22, y: 54 },
  },
  tree: {
    plate: "tree",
    fx: "redsparks",
    relics: {
      "shrike-still": { x: 28, y: 42 },
      "iron-tree": { x: 76, y: 34 },
      "thorn-shard": { x: 33, y: 86 },
    },
    npc: { x: 62, y: 14 },
  },
};

// ── The painting follows the words ─────────────────────────────────────────
// As the simulacron speaks, the latest place it names becomes the image.
const SCENE_WORDS: [RegExp, PlateId][] = [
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
