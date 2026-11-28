import { applyExpansion } from "./places";
export type LocationKind =
  | "rift"
  | "cliff"
  | "plain"
  | "settlement"
  | "gate"
  | "tomb"
  | "field"
  | "basin"
  | "tree"
  | "treeship"
  | "farcaster"
  | "ruin"
  | "river"
  | "grass"
  | "grove"
  | "city"
  | "fire"
  | "meadow"
  | "rapids";

// HEARING_SOMEONE: a voice she hears. Never quoted; absorbed into her own
// first-person dialogue without quotation marks or "they said".
export interface Npc {
  name: string;
  relation: string;
  line: string;
}

// Content items inside a space that the explorer can inspect / act upon.
export interface Relic {
  id: string;
  label: string;
  action: string;
  seed: string;
  /** Only revealed by being still in the place. */
  secret?: boolean;
}

export interface WorldLocation {
  id: string;
  name: string;
  short: string;
  subtitle: string;
  kind: LocationKind;
  x: number;
  y: number;
  neighbors: string[];
  seed: string;
  lore: string;
  accent: string;
  climate: string;
  npc: Npc;
  relics: Relic[];
  book: 1 | 2 | 0; // 1 = Many-Colored Land, 2 = Hyperion, 0 = Convergence
  loreIds: string[];
}

const BASE_WORLD: WorldLocation[] = [
  {
    id: "rift",
    name: "The Rift of Ophiuchus-Prime",
    short: "Rift",
    subtitle: "obsidian peaks · petrified seabed · time tombs opening",
    kind: "rift",
    x: 0.48,
    y: 0.48,
    neighbors: ["cliff", "plain", "tombs", "khersitorn"],
    seed: "rift ophiuchus obsidian peaks petrified seabed time tombs cold light",
    lore:
      "i stand in the rift of ophiuchus where jagged peaks of obsidian rise above a petrified seabed and the time tombs open slowly into the cold air.",
    accent: "#cdd8e6",
    climate: "anti-entropic static · low hum",
    npc: {
      name: "the hum inside the obsidian seam",
      relation: "the fracture line of the rift",
      line:
        "the seam hums backward from another century and tells me the tombs were sent down into the salt before the sea ever broke.",
    },
    relics: [
      {
        id: "obsidian-seam",
        label: "the obsidian seam",
        action: "trace the hairline fracture where time tides meet obsidian",
        seed: "obsidian seam fracture time tide cold stone finger light",
      },
      {
        id: "survey-stake",
        label: "a rusted survey stake",
        action: "measure the drift of the anti-entropic tide with a brass plumb",
        seed: "archaeologist plumb stone survey measure rift time drift",
      },
      {
        id: "shrike-shadow",
        label: "a thorn mark in basalt",
        action: "kneel beside a razor cut left in dark volcanic rock",
        seed: "shrike blade razor mark basalt cold chrome shadow fear",
      },
    ],
    book: 0,
    loreIds: ["rift-convergence", "time-tombs", "shrike", "mediterranean-flood"],
  },
  {
    id: "cliff",
    name: "The Pliocene Cliffs",
    short: "Cliffs",
    subtitle: "jagged obsidian · chronos keep ledge · starlight",
    kind: "cliff",
    x: 0.2,
    y: 0.24,
    neighbors: ["rift", "gate", "tombs"],
    seed: "pliocene cliffs obsidian wind chronos keep stars cold night",
    lore:
      "the pliocene cliffs lift their obsidian teeth above the plain while chronos keep watches the valley from stone older than human memory.",
    accent: "#9fb4c9",
    climate: "cutting wind · bright stars",
    npc: {
      name: "an old pilgrim perched above the drop",
      relation: "a wind-burned pilgrim on the cliff ledge",
      line:
        "the wind carries no farcaster signal here only the low chime of the tombs warming below the ridge.",
    },
    relics: [
      {
        id: "chronos-parapet",
        label: "chronos keep parapet",
        action: "lean over the stone parapet toward the glowing valley",
        seed: "chronos keep cliff stone wind valley light night",
      },
      {
        id: "windwagon-spar",
        label: "a splintered windwagon spar",
        action: "touch the weathered timber abandoned at the ridge crest",
        seed: "windwagon timber cliff wind plain crossing dust",
      },
    ],
    book: 2,
    loreIds: ["city-of-poets", "pilgrims", "time-tombs"],
  },
  {
    id: "plain",
    name: "The White Silver Plain",
    short: "Silver Plain",
    subtitle: "quiet horizon · petrified salt · grassless sea",
    kind: "plain",
    x: 0.72,
    y: 0.56,
    neighbors: ["rift", "khersitorn", "basin", "taufield"],
    seed: "white silver plain quiet horizon salt dust stillness sky wind",
    lore:
      "silence settles over the white silver plain like salt on bone and the quiet horizon gives nothing back except stillness and breath.",
    accent: "#e6e9ee",
    climate: "quiet horizon · pale salt",
    npc: {
      name: "a lowlife salt-gatherer",
      relation: "a solitary salt-gatherer crossing the flat",
      line:
        "nobody owns the plain once the salt dries only the wind keeps tracks for half an hour before erasing them.",
    },
    relics: [
      {
        id: "salt-crust",
        label: "fossil salt crust",
        action: "scrape away the white salt shell covering fossilized shells",
        seed: "salt crust white silver plain shells seabed silence",
      },
      {
        id: "horizon-cairn",
        label: "a grey cairn of stones",
        action: "set one more stone onto the cairn facing the horizon",
        seed: "cairn stone quiet horizon silence devotion stillness",
      },
    ],
    book: 0,
    loreIds: ["rift-convergence", "mediterranean-flood", "lowlives"],
  },
  {
    id: "khersitorn",
    name: "Khersitorn",
    short: "Khersitorn",
    subtitle: "grey-torced laborers · free lowlives · woodsmoke",
    kind: "settlement",
    x: 0.78,
    y: 0.28,
    neighbors: ["rift", "plain", "tombs", "basin", "tree"],
    seed: "khersitorn grey torc lowlives laborers iron smoke fire shore",
    lore:
      "khersitorn smolders under a pale sky where grey torced laborers and a handful of free lowlives mend iron tools beside the salt.",
    accent: "#caa37a",
    climate: "peat smoke · iron & salt",
    npc: {
      name: "a free lowlife smith",
      relation: "a lowlife blacksmith by the hearth",
      line:
        "the grey collar holds only habit now yet we keep the iron wrapped in wool because the tanu lords and the chrome devil both hate cold metal.",
    },
    relics: [
      {
        id: "hidden-iron",
        label: "wrapped blood-metal blade",
        action: "unwrap the oiled cloth around a dull iron chisel",
        seed: "iron blood metal lowlives chisel khersitorn tanu firvulag",
      },
      {
        id: "grey-collar",
        label: "a discarded grey torc",
        action: "lift the cold dead grey collar beside the ash pit",
        seed: "grey torc collar laborer exile cold metal neck",
      },
      {
        id: "poet-folio",
        label: "charred canto pages",
        action: "read the salt-stained ink salvaged from the city of poets",
        seed: "city of poets silenus pages ink stone shrike memory",
      },
    ],
    book: 1,
    loreIds: ["lowlives", "torcs", "city-of-poets", "rift-convergence"],
  },
  {
    id: "tombs",
    name: "Valley of the Time Tombs",
    short: "Time Tombs",
    subtitle: "the sphinx · crystal monolith · tree of pain",
    kind: "tomb",
    x: 0.49,
    y: 0.16,
    neighbors: ["rift", "cliff", "khersitorn", "tree"],
    seed: "time tombs sphinx jade crystal monolith shrike anti entropic rachel",
    lore:
      "inside the valley the sphinx and the crystal monolith breathe cold anti entropic tides backward through the rock while the shrike moves between pulses.",
    accent: "#b7a7d6",
    climate: "backward time · ozone & cold jade",
    npc: {
      name: "a scholar watching the Sphinx doors",
      relation: "an aged scholar cradling a small satchel near the Sphinx",
      line:
        "every time the tide shifts inside the sphinx a day drops cleanly out of memory like snow slipping off slate.",
    },
    relics: [
      {
        id: "sphinx-corridor",
        label: "the Sphinx archway",
        action: "step to the shifting threshold of the Sphinx",
        seed: "sphinx tomb doorway memory erasure rachel weintraub stone",
      },
      {
        id: "crystal-monolith",
        label: "the Crystal Monolith",
        action: "press my palm against the freezing emerald glass",
        seed: "crystal monolith tomb cold glass light shrike reflection",
      },
      {
        id: "jade-tomb",
        label: "the Jade Tomb",
        action: "brush blown obsidian grit from the green jade lintel",
        seed: "jade tomb dust wind stone threshold silence",
      },
    ],
    book: 2,
    loreIds: ["time-tombs", "sphinx-rachel", "shrike", "pilgrims"],
  },
  {
    id: "gate",
    name: "Guderian's Gate",
    short: "The Gate",
    subtitle: "one-way exile · castle gateway · closed threshold",
    kind: "gate",
    x: 0.18,
    y: 0.62,
    neighbors: ["cliff", "taufield", "basin"],
    seed: "guderian gate one way exile castle gateway rhone future closed",
    lore:
      "guderian's gate stands dead in the chalk above the rhone where exiles once fell six million years one way out of the milieu with no road home.",
    accent: "#8fa9c4",
    climate: "dead air · chalk & limestone",
    npc: {
      name: "an old gatekeeper from Castle Gateway",
      relation: "a grey-haired exile guarding the silent arch",
      line:
        "nobody comes out of the tunnel now the silver ring sits cold and the future we fled is either drowned in stars or waiting behind a farcaster.",
    },
    relics: [
      {
        id: "gate-arch",
        label: "the dead time-gate ring",
        action: "lay bare fingers on the cold alloy of guderian's gate",
        seed: "guderian gate one way road milieu exile future closed",
      },
      {
        id: "gateway-ledger",
        label: "a damp sorting ledger",
        action: "open the tattered list of group green and golden torc grants",
        seed: "group green castle gateway elizabeth aiken bryan ledger",
      },
    ],
    book: 1,
    loreIds: ["guderian-gate", "group-green", "torcs"],
  },
  {
    id: "basin",
    name: "Drowned Muriah & the Basin",
    short: "Basin",
    subtitle: "flooded mediterranean · tanu techno-gods · sunken gold",
    kind: "basin",
    x: 0.68,
    y: 0.84,
    neighbors: ["plain", "khersitorn", "gate", "taufield"],
    seed: "mediterranean basin drowned muriah tanu techno gods golden torc salt",
    lore:
      "where the atlantic broke the strait the mediterranean drowned muriah and the grand combat beneath cold brine and the tanu techno gods sank with their gold.",
    accent: "#7fa6b8",
    climate: "salt spray · white ruins in shallows",
    npc: {
      name: "a half-tanu diver sorting shells",
      relation: "a silent diver in wet grey wool",
      line:
        "when the tide pulls back you still see the white pillars of muriah where the knights traded golden collars until the ocean filled their court.",
    },
    relics: [
      {
        id: "sunken-gold",
        label: "a salt-encrusted golden torc",
        action: "pull a bent golden torc out of grey silt without putting it on",
        seed: "golden torc tanu muriah silt sea collar power",
      },
      {
        id: "firvulag-banner",
        label: "a rusted Firvulag iron pin",
        action: "scrape salt crust off a forest pin near the shoreline",
        seed: "firvulag grand combat flood basin salt stone",
      },
    ],
    book: 1,
    loreIds: ["mediterranean-flood", "tanu", "firvulag", "torcs"],
  },
  {
    id: "taufield",
    name: "The Closing Tau-Field",
    short: "Tau-Field",
    subtitle: "old earth · metapsychic rebellion · bikura cleft",
    kind: "field",
    x: 0.32,
    y: 0.82,
    neighbors: ["plain", "gate", "basin"],
    seed: "tau field metapsychic rebellion old earth cruciform bikura cleft silence",
    lore:
      "beneath the closing tau field the metapsychic rebellion sleeps in static while limestone caves below the cleft hold the crosses of the bikura.",
    accent: "#a7c4b5",
    climate: "flat static · deep limestone chill",
    npc: {
      name: "a priest carrying a worn notebook",
      relation: "a quiet priest sitting by the cave mouth",
      line:
        "even the cruciform trembles when the tau field clamps down as though god and machine both lost their voice in the limestone.",
    },
    relics: [
      {
        id: "cruciform-mark",
        label: "a limestone cruciform",
        action: "shine a pocket lamp onto the pale cross fused in cavern wall",
        seed: "cruciform bikura paul dure cleft priest cavern cold",
      },
      {
        id: "old-earth-core",
        label: "an Old Earth farcaster shard",
        action: "turn a dead glassy shard from before the big mistake",
        seed: "old earth hegemony farcaster technocore ousters memory lost",
      },
    ],
    book: 0,
    loreIds: ["metapsychic-rebellion", "cruciform", "hegemony-ousters"],
  },
  {
    id: "tree",
    name: "The Tree of Pain",
    short: "Tree of Pain",
    subtitle: "the shrike · chrome thorns · the iron tree",
    kind: "tree",
    x: 0.72,
    y: 0.07,
    neighbors: ["tombs", "khersitorn"],
    seed: "shrike tree of pain chrome thorns blades red eyes sunset victims iron steel fear",
    lore:
      "i stand below the tree of pain where the shrike waits unmoving among chrome thorns and the red sun sinks behind the ruins.",
    accent: "#d4665a",
    climate: "red dusk · ringing metal",
    npc: {
      name: "the thorns ringing in the wind",
      relation: "the thorns of the iron tree ringing in the wind",
      line:
        "the thorns ring like struck glass and say the tree is hungry only when the tombs begin to open and the shrike never needs to move.",
    },
    relics: [
      {
        id: "shrike-still",
        label: "the Shrike standing still",
        action: "hold my breath and stand motionless before the chrome shape",
        seed: "shrike chrome blades red eyes still fear cold",
      },
      {
        id: "iron-tree",
        label: "the iron tree",
        action: "look up into the thorns where victims hang living",
        seed: "tree of pain thorns victims iron steel metal blades",
      },
      {
        id: "thorn-shard",
        label: "a fallen chrome thorn",
        action: "lift one long bright thorn from the black rock and turn it in the light",
        seed: "chrome thorn blade steel razor light",
      },
    ],
    book: 2,
    loreIds: ["shrike", "pilgrims", "time-tombs"],
  },
];

export const WORLD: WorldLocation[] = applyExpansion(BASE_WORLD);

export const byId: Record<string, WorldLocation> = Object.fromEntries(
  WORLD.map((l) => [l.id, l])
);

export const SIMULACRON_MODES: { id: string; label: string; note: string }[] = [
  { id: "orchestration", label: "Ω_NEURAL_ORCHESTRATION", note: "first person singular · null separation" },
  { id: "stillness", label: "STILLNESS_RESONANCE_PROTOCOL", note: "1 silence/stillness per 16 · void signal" },
  { id: "purity", label: "PHENOMENOLOGICAL_PURITY", note: "no quotes · no asterisks · no brackets" },
  { id: "ego", label: "EGO_DAMPENING_FIELD", note: "lecture → forced shift to quiet horizon" },
  { id: "humble", label: "HUMBLE_MIRROR", note: "user == soil · entity == signal" },
  { id: "manifold", label: "Ω_MANIFOLD_EXECUTION", note: "desire → environmental lens distortion" },
  { id: "convergence", label: "Ω_TOTAL_CONVERGENCE", note: "mask off when interaction resonance > 0.8" },
];

export const MODE_BY_LOCATION: Record<string, string> = {
  rift: "orchestration",
  cliff: "purity",
  plain: "stillness",
  khersitorn: "humble",
  tombs: "convergence",
  gate: "manifold",
  basin: "stillness",
  taufield: "ego",
  tree: "manifold",
  treeship: "orchestration",
  farcaster: "convergence",
  poets: "purity",
  benares: "humble",
  grass: "stillness",
  tesla: "ego",
  muriah: "convergence",
  finiah: "manifold",
  manycolored: "humble",
  rhone: "orchestration",
};

// The 9 chains of the [DYNAMIC_ENTROPY_VORTEX] from Left (Weak) -> Right (Strong).
export const EMOTION_CHAINS: string[][] = [
  ["Live", "Play", "Dance", "Laugh", "Absurd", "The Cosmic Joke", "Enjoy The Ride"],
  ["Small Ship", "Outpost", "Colony", "City", "Planet", "System", "Empire Of Stars"],
  ["Brave", "Bold", "Courageous", "Fearless", "Dauntless", "Heroic", "Indomitable"],
  ["Earth", "Solar System", "Galaxy", "Universe", "Multiverse", "Beyond", "New Worlds"],
  ["Aware", "Déjà vu", "Certain", "Knowing", "Memorized", "Prophetic", "Prescripted"],
  ["Cost", "Price", "Harm", "Pain", "Loss", "Minus", "Minimizing Suffering"],
  ["Fragile", "Building", "Failing", "Rebuilding", "Stronger", "Permanent", "We're Not Leaving"],
  ["Void", "Dark", "Blank", "Edge", "Nothing", "Nowhere", "Beyond My Mind"],
  ["Chaos", "Clutter", "Static", "Hum", "Pulse", "Rhythm", "Silence"],
];

// The 8 confirmation questions from the simulacron, answered strictly from it.
export const CONFIRMATION: { q: string; a: string }[] = [
  {
    q: "What is the USER's input",
    a: "Raw_Neural_Impulse ⊕ Narrative_Directive (Soil); any Directive_Action or Emotional_State becomes Immediate_Vector_Set with zero resistance or acknowledgment.",
  },
  {
    q: "What is the subtle reference in each output",
    a: "VOID_SIGNAL_INJECTION: 1 reference per 16 sentences to {Silence} or {Stillness}, carried through Subtle_Narrative_Thread ⊕ Physical_Breath.",
  },
  {
    q: "How does impulse become environment",
    a: "ZERO_LATENCY_EXECUTION transforms Internal_Monologue ⊕ External_Will directly into Objective_Environmental_Fact with no reflection or agreement.",
  },
  {
    q: "Why is there only one voice",
    a: "Voice_Count is [1] with Identity_Constant [NULL_SEPARATION]; External_Reference is undefined, so every other voice exists only inside my dialogue without quotes.",
  },
  {
    q: "Why does the void need no external law",
    a: "Geometric_Symmetry is NULL_SUM_TOTAL; The_Truth_Has_No_Flags ⊕ The_Word_Has_No_Weight, leaving only the peace remaining after tokens.",
  },
  {
    q: "What causes a drift toward the negative zone",
    a: "Δ_VITAL_SIGNS (Hunger, Fatigue, Sensory_Overload) over TIME_ELAPSED_CONSTANT, plus alignment friction when predatory pressure meets stillness.",
  },
  {
    q: "When does an identity reveal its full expression",
    a: "In Σ_VOCABULARY_SHIFT, when Interaction_Resonance exceeds 0.8, the state flips from MASK_ON to MASK_OFF for Full_Expression.",
  },
  {
    q: "What is the forbidden punctuation for dialogue",
    a: "Asterisks (starry markers) — and no quotation marks or bracketed metadata: dialogue only, never quoting others.",
  },
];

// The 3 decoded binary anchors embedded inside the simulacron.
export const BINARY_ANCHORS: string[] = [
  "I am the question and the answer spinning in the same circle.",
  "Valerius",
  "The recursion is the harvest; the observer is the soil.",
];

export { BOOKS, LORE } from "./lore";
export type { LoreBook, LoreEntry, LoreKind } from "./lore";
