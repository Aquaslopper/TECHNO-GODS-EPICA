// ═══════════════════════════════════════════════════════════════════════════
//  THE EXPANSION — more of both books to walk through.
//
//  `PATCHES` adds relics, a hidden stillness-secret, new paths and a longer
//  fragment trail to the nine original places. `NEW_PLACES` are ten more
//  landscapes: five from Hyperion's road and five from the Many-Colored Land.
//
//  A relic marked `secret` is only revealed by being still in its place.
//  Everything is written the way the simulacron speaks: first person, no
//  quotes, no asterisks, no bracketed words.
// ═══════════════════════════════════════════════════════════════════════════

import type { Relic, WorldLocation } from "./world";

const r = (id: string, label: string, action: string, seed: string): Relic => ({ id, label, action, seed });
const secret = (id: string, label: string, action: string, seed: string): Relic => ({
  id,
  label,
  action,
  seed,
  secret: true,
});

type Patch = Partial<Omit<WorldLocation, "relics">> & { relics?: Relic[] };

export const PATCHES: Record<string, Patch> = {
  rift: {
    neighbors: ["cliff", "plain", "tombs", "khersitorn", "muriah"],
    loreIds: ["rift-convergence", "valerius", "time-tombs", "shrike", "pliocene-world", "two-gates", "mediterranean-flood"],
    relics: [
      r("ammonite", "a giant ammonite", "press my palm against the spiral shell fossilised in the black glass", "fossil ammonite shell salt seabed stone spiral"),
      secret("rib-bones", "the ribs of something enormous", "kneel at the white ribs lying half buried in the cracked seabed", "bones ribs seabed fossil salt cracked"),
    ],
  },
  cliff: {
    neighbors: ["rift", "gate", "tombs", "poets", "grass"],
    loreIds: ["chronos-keep", "bridle-range", "pilgrims-seven", "church-final-atonement", "hyperion-world", "pilgrimage-tales"],
    relics: [
      r("chronos-keep", "the lit windows of Chronos Keep", "climb the last stair toward the lamps of the fortress carved into the mountain", "chronos keep fortress stone cliff lamp mountain"),
      secret("valley-lights", "tiny lights far below in the cloud", "watch the pinpricks of light drift in the mist below the ledge", "lights cloud valley mist below ledge night"),
    ],
  },
  plain: {
    neighbors: ["rift", "khersitorn", "basin", "taufield", "muriah"],
    loreIds: ["grand-combat", "chalikos", "ogres", "first-comers", "lowlives", "celtic-echoes"],
    relics: [
      r("honeycomb-coral", "a honeycomb of fossil coral", "run my fingers over the pale honeycomb pressed into the salt", "coral fossil honeycomb salt seabed shell"),
      secret("mirror-sun", "the low sun on the salt", "stand where the sun lies like a road across the salt", "sun salt silence stillness horizon light"),
    ],
  },
  khersitorn: {
    neighbors: ["rift", "plain", "tombs", "basin", "tree", "finiah"],
    loreIds: ["blood-metal", "torcs", "sebi-gomnol", "ramas", "hybrids", "hyperion-cantos", "lowlives"],
    relics: [
      r("far-beasts", "great beasts on the far shore", "watch the slow shapes moving along the shoreline at sunset", "beasts shore sunset herd far dusk smoke"),
      secret("pelt-bundle", "a bundle under the fur", "lift the fur and unwrap what someone hid beneath it", "fur bundle hidden iron wool cloth smoke"),
    ],
  },
  tombs: {
    neighbors: ["rift", "cliff", "khersitorn", "tree", "poets"],
    loreIds: ["time-tombs", "sphinx-rachel", "merlin-sickness", "jade-tomb", "crystal-monolith", "obelisk", "sol-weintraub"],
    relics: [
      r("obelisk", "the Obelisk", "stand in the long shadow that points toward the past", "obelisk shadow tomb valley sand dark spire"),
      secret("stone-bridge", "a bridge between the monuments", "cross the narrow bridge that links two of the tombs", "bridge stone tomb valley wind sand"),
    ],
  },
  gate: {
    x: 0.15,
    y: 0.64,
    neighbors: ["cliff", "taufield", "basin", "manycolored", "rhone"],
    loreIds: ["guderian-gate", "madame-guderian", "exile-rules", "milieu", "group-green", "castle-gateway"],
    relics: [
      r("cliff-statue", "a weathered statue in the cliff", "touch the robed figure standing in a niche beside the ring", "statue stone cliff chalk figure exile gate"),
      secret("river-glint", "a glint on the river below", "watch the light moving on the river far below the stair", "river valley light below stair forest road"),
    ],
  },
  basin: {
    neighbors: ["plain", "khersitorn", "gate", "taufield", "muriah"],
    loreIds: ["mediterranean-flood", "tanu", "duat", "brede-ship", "firvulag", "first-comers"],
    relics: [
      r("mosaic-knight", "a golden knight in the mosaic", "wade to the arch where a golden knight is set in tile above the water", "mosaic golden knight arch marble tanu muriah water"),
      secret("far-towers", "the far towers in the haze", "stand still and watch the old towers shine through the haze", "towers haze muriah marble sunken distance"),
    ],
  },
  taufield: {
    neighbors: ["plain", "gate", "basin", "tesla", "manycolored"],
    loreIds: ["cruciform", "bikura", "paul-dure", "father-hoyt", "old-earth", "metapsychic-rebellion"],
    relics: [
      r("ruined-bridge", "a ruined bridge in the mist", "follow the line of the broken bridge across the misty drop", "bridge ruin mist waterfall cleft limestone cold"),
      secret("lamp-falls", "the long thread of falling water", "listen to the white thread of water falling outside the cleft", "waterfall water falling cleft silence lamp cold"),
    ],
  },
  tree: {
    loreIds: ["shrike", "tree-of-pain", "shrike-palace", "church-final-atonement", "moneta", "kassad", "pilgrims-seven"],
    relics: [
      r("shrike-palace", "the ruined towers on the horizon", "look across the black rock toward the ruined towers where the red sun sinks", "shrike palace towers ruin sunset thorns dusk"),
      secret("red-sun", "the red sun", "stand still while the red sun sinks behind the towers", "red sun sunset shrike silence dusk light"),
    ],
  },
};

const NPC = (name: string, relation: string, line: string) => ({ name, relation, line });

export const NEW_PLACES: WorldLocation[] = [
  // ───────────────────────── HYPERION'S ROAD ─────────────────────────
  {
    id: "treeship",
    name: "The Treeship Yggdrasill",
    short: "Treeship",
    subtitle: "living wood · crystal sails · the Templar walkway",
    kind: "treeship",
    x: 0.06,
    y: 0.06,
    neighbors: ["farcaster"],
    seed: "treeship yggdrasill templar tree crystal sails stars planet lantern erg",
    lore: "i stand on the walkway of the treeship yggdrasill where a living tree sails between stars under sails of crystal.",
    accent: "#7fe0b0",
    climate: "starlight · warm lantern light",
    npc: NPC(
      "a Templar on the walkway",
      "a robed Templar at the rail of the walkway",
      "the tree is awake all the way down to its roots and it hums when an erg turns the light and the shrike is only another weather in the dark between suns."
    ),
    relics: [
      r("crystal-canopy", "the crystal canopy", "watch the crystal sails drink the light of the far sun", "crystal sails canopy light sun star tree"),
      r("heartwood-door", "a lantern-lit door in the heartwood", "lay my palm against the warm wood beside the little door", "heartwood door lantern wood tree warm templar"),
      r("blue-world", "the blue world below", "look down at the blue-green planet turning under the branches", "planet blue world turning stars below tree"),
      secret("drifting-galaxy", "a spiral of far stars", "stand still and let the spiral of far stars fill my eyes", "galaxy stars spiral silence stillness dark"),
    ],
    book: 2,
    loreIds: ["treeships", "templars-muir", "het-masteen", "ergs", "hawking-drive", "hegemony"],
  },
  {
    id: "farcaster",
    name: "The Farcaster Hall",
    short: "Farcasters",
    subtitle: "portals to the WorldWeb · every door a different world",
    kind: "farcaster",
    x: 0.1,
    y: 0.21,
    neighbors: ["treeship", "benares"],
    seed: "farcaster portal hall hegemony worldweb door world beach snow city forest traveler banner",
    lore: "i stand in the farcaster hall where every tall doorway opens on another world and travelers step from one sky into the next.",
    accent: "#8fb8ff",
    climate: "cool light · many skies",
    npc: NPC(
      "a traveler in white",
      "a traveler in white robes by the beach portal",
      "one step and the sea is warm and two steps and it snows and the web hands out whole worlds like coins and asks only that nobody ask where the door was before."
    ),
    relics: [
      r("beach-portal", "the beach portal", "stand at the edge of the doorway where the sea breaks on white sand", "beach portal sea sand moons farcaster door warm"),
      r("snow-portal", "the snow portal", "hold a hand out to the cold that rolls through the mountain doorway", "snow mountain portal cold peak cloud door"),
      r("city-portal", "the rain-city portal", "watch the wet neon street shiver inside its frame", "city portal rain neon street light door"),
      r("forest-portal", "the forest portal", "look into the green doorway where alien trees glow in the dark", "forest portal green trees alien glow door"),
      secret("hegemony-banner", "the blue banner of the Hegemony", "stand still beside the banner until the hall goes quiet", "banner hegemony blue hall silence stillness"),
    ],
    book: 2,
    loreIds: ["farcasters", "hegemony", "technocore", "gladstone", "ousters", "siri-merin", "consul"],
  },
  {
    id: "poets",
    name: "The City of Poets",
    short: "City of Poets",
    subtitle: "ruined colonnades · loose pages · the king's abandoned court",
    kind: "ruin",
    x: 0.34,
    y: 0.07,
    neighbors: ["cliff", "tombs"],
    seed: "city of poets silenus billy ruins statue ivy pages manuscript fountain dusk monolith",
    lore: "i walk through the city of poets where ivy holds the statues and loose pages turn over in the red wind.",
    accent: "#c9805a",
    climate: "red dusk · loose paper",
    npc: NPC(
      "the wind among the pages",
      "the dry wind turning the pages across the plaza",
      "the wind reads aloud from every loose sheet at once and says the poet burned the best of it and the king burned the rest and the shrike took only the quiet."
    ),
    relics: [
      r("poet-statue", "the ivy-covered poet", "brush the ivy from the stone face of the poet above the plaza", "statue poet ivy stone plaza ruin"),
      r("red-banner", "a torn red banner", "smooth the faded red banner hanging from the colonnade", "banner red torn colonnade ruin king court"),
      r("scattered-pages", "pages of the Cantos", "gather the torn pages blowing across the flagstones", "pages cantos manuscript poet ink paper silenus wind"),
      r("dry-fountain", "the broken fountain", "look into the dry basin of the broken fountain", "fountain broken basin dry plaza stone statue"),
      secret("loose-page", "one page held in the air", "stand still and watch a single page hang in the wind", "page air wind silence stillness poet"),
    ],
    book: 2,
    loreIds: ["city-of-poets", "silenus", "sad-king-billy", "hyperion-cantos", "keats-poet", "johnny-keats", "brawne-lamia"],
  },
  {
    id: "benares",
    name: "The Barge Benares",
    short: "The Benares",
    subtitle: "river mantas · patchwork sail · the Hoolie at sunset",
    kind: "river",
    x: 0.06,
    y: 0.37,
    neighbors: ["farcaster", "grass"],
    seed: "benares barge hoolie river manta sail lantern sunset pilgrims mist pier",
    lore: "i ride the barge benares up the hoolie river at sunset while river mantas draw it through the flooded paddies.",
    accent: "#e8b060",
    climate: "warm river light · drifting mist",
    npc: NPC(
      "a pilgrim at the stern",
      "a pilgrim leaning on the stern rail",
      "the river mantas pull without being asked and the barge goes upstream because the world behind us is burning and the one ahead is waiting with its blades."
    ),
    relics: [
      r("patchwork-sail", "the patchwork sail", "touch the patched cloth of the sail where the evening wind fills it", "sail patchwork barge wind cloth river"),
      r("barge-lanterns", "the cabin lanterns", "warm my hands at the lanterns hung along the cabin", "lantern cabin barge warm light river evening"),
      r("river-manta", "a river manta", "watch the great manta glide ahead under the tow rope", "manta river rope water glide sunset"),
      secret("sun-path", "the sun's road on the water", "stand still while the sun lays a road across the river", "sun river water light silence stillness sunset"),
    ],
    book: 2,
    loreIds: ["benares", "keats-city", "pilgrimage-tales", "kassad", "moneta", "silenus"],
  },
  {
    id: "grass",
    name: "The Sea of Grass",
    short: "Sea of Grass",
    subtitle: "the windwagon · waves of grass · the Bridle Range ahead",
    kind: "grass",
    x: 0.06,
    y: 0.53,
    neighbors: ["benares", "cliff"],
    seed: "windwagon sea of grass sails wheel grass wind pilgrims mountains bridle range storm",
    lore: "i cross the sea of grass on the windwagon where the wind runs through the tall grass in waves and the bridle range waits low on the horizon.",
    accent: "#d8c860",
    climate: "high wind · golden light",
    npc: NPC(
      "a cloaked pilgrim at the bow",
      "a cloaked pilgrim standing at the bow",
      "nobody steers the windwagon and it still knows the way and the grass bows down in long waves ahead of us as if the whole plain were being told something."
    ),
    relics: [
      r("windwagon-sails", "the windwagon's sails", "watch the white sails fill and lean against the storm light", "sails windwagon white wind storm light mast"),
      r("iron-wheel", "a great wheel of the windwagon", "rest a hand on the spoked wheel humming through the grass", "wheel windwagon grass hum spoke wood"),
      r("grass-waves", "the waves in the grass", "kneel at the rail and watch the long waves run through the grass", "grass waves wind plain gold green sea"),
      secret("bridle-peaks", "the peaks of the Bridle Range", "stand still and let the far peaks come slowly clear", "mountains peaks bridle range far silence stillness horizon"),
    ],
    book: 2,
    loreIds: ["sea-of-grass", "sol-weintraub", "merlin-sickness", "het-masteen", "bridle-range", "epilogue-wizard"],
  },
  {
    id: "tesla",
    name: "The Tesla Grove",
    short: "Tesla Grove",
    subtitle: "lightning trees · the cleft's mouth · the Cave Tombs",
    kind: "grove",
    x: 0.22,
    y: 0.94,
    neighbors: ["taufield"],
    seed: "tesla trees lightning electric storm grove cave tombs priest cruciform mist violet",
    lore: "i stand at the edge of the tesla grove where giant trees gather charge from the air and the dark mouth of the cave tombs waits beyond them.",
    accent: "#8f9cff",
    climate: "static · blue lightning",
    npc: NPC(
      "a lone robed figure",
      "a lone robed figure at the edge of the grove",
      "the trees take the storm out of the sky and give it back all night and a man once chose to hang in them rather than let the cross carry him home."
    ),
    relics: [
      r("tesla-tree", "the great Tesla tree", "stand under the giant tree while the lightning walks along its branches", "tesla tree lightning branch electric giant"),
      r("branch-lightning", "lightning in the branches", "watch the blue lightning run from branch to branch overhead", "lightning branch blue electric storm sky"),
      r("cave-tombs", "the mouth of the Cave Tombs", "look into the dark mouth of the cave beyond the trees", "cave tombs mouth dark rock labyrinth"),
      secret("glowing-stream", "the glowing water", "stand still where the stream carries the light of the storm", "stream water glow storm silence stillness mist"),
    ],
    book: 2,
    loreIds: ["tesla-trees", "paul-dure", "cruciform", "cave-tombs", "bikura", "father-hoyt"],
  },

  // ─────────────────────── THE MANY-COLORED LAND ───────────────────────
  {
    id: "muriah",
    name: "Muriah, the Golden City",
    short: "Muriah",
    subtitle: "glass towers · golden banners · the Tanu court",
    kind: "city",
    x: 0.45,
    y: 0.73,
    neighbors: ["rift", "manycolored", "basin", "plain"],
    seed: "muriah tanu golden city towers banners knights chaliko torc white silver plain court",
    lore: "i walk the causeway of muriah where the tanu knights ride past on their clawed mounts under banners of every color.",
    accent: "#f0d890",
    climate: "bright summer light · banners in the wind",
    npc: NPC(
      "a Tanu knight",
      "a tall Tanu knight on a chaliko",
      "the golden collar sits light on a lord and heavy on a servant and the city shines because every tower stands on somebody's obedience."
    ),
    relics: [
      r("tanu-banner", "a banner of the court", "read the blue and gold emblem on the banner hanging from the causeway", "banner tanu court blue gold emblem causeway"),
      r("golden-palace", "the golden-domed palace", "look up at the golden domes above the white towers", "palace golden dome tower white muriah light"),
      r("chaliko-claws", "the clawed feet of a chaliko", "kneel to look at the great clawed feet of the knight's mount", "chaliko claws feet mount knight causeway"),
      secret("palace-guard", "a guard with a spear", "stand still beside the guard until he turns his head", "guard spear causeway tanu silence stillness"),
    ],
    book: 1,
    loreIds: ["muriah", "nodonn", "lord-creyn", "thagdal", "guilds-mental", "metapsychic-powers"],
  },
  {
    id: "finiah",
    name: "Finiah Burning",
    short: "Finiah",
    subtitle: "the barium city · fire on the Proto-Rhine · the Lowlife assault",
    kind: "fire",
    x: 0.93,
    y: 0.5,
    neighbors: ["khersitorn"],
    seed: "finiah burning city fire river lowlives firvulag ogre obsidian ladders wall smoke boats",
    lore: "i watch finiah burn from the river where lowlives and firvulag swarm over the walls and the whole night turns orange.",
    accent: "#f08a40",
    climate: "smoke and embers · firelight on water",
    npc: NPC(
      "a lowlife in the boat",
      "a lowlife crouched in the raiding boat",
      "we came at the edge of the truce with iron wrapped in wool and the city that made the torcs is burning and nobody will ever mine barium here again."
    ),
    relics: [
      r("obsidian-ogre", "an ogre on the wall", "watch the giant in black obsidian armour wade through the defenders", "ogre giant obsidian armour wall firvulag fire"),
      r("city-banner", "a black banner of Finiah", "look at the black banner with its pale emblem above the wall", "banner black emblem wall city finiah"),
      r("assault-ladders", "the assault ladders", "touch the iron-shod ladders leaning against the burning wall", "ladders wall assault iron fire finiah"),
      secret("burning-tower", "the burning tower", "stand still while the tall tower burns against the dark", "tower burning fire dark silence stillness city"),
    ],
    book: 1,
    loreIds: ["finiah", "finiah-plan", "velteyn", "howlers", "yeochee-pallol", "richard-voorhees"],
  },
  {
    id: "manycolored",
    name: "The Many-Colored Land",
    short: "Many-Colored Land",
    subtitle: "meadows in every color · mammoth herds · a balloon on the morning",
    kind: "meadow",
    x: 0.27,
    y: 0.66,
    neighbors: ["gate", "taufield", "muriah", "rhone"],
    seed: "many colored land meadow flowers mammoth herd deer river balloon mountains waterfall tree morning",
    lore: "i stand in the many colored land where wildflowers cover the slopes in every color and mammoths cross the river below the snow peaks.",
    accent: "#ffb347",
    climate: "bright morning · flowers and river spray",
    npc: NPC(
      "a scout in the great tree",
      "a scout sitting in the branches of the great tree",
      "the land is so wide and so many colored that the exotics named their whole world after it and nobody who sees it first believes that anything could ever be wrong in it."
    ),
    relics: [
      r("mammoth-herd", "the mammoth herd", "watch the mammoths cross the flowering slope toward the river", "mammoth herd slope flowers river elephants"),
      r("red-balloon", "a red and gold balloon", "follow the balloon drifting high above the valley", "balloon red gold sky valley drifting"),
      r("deer-herd", "deer at the river", "watch the deer step down to the shining river in single file", "deer river herd shallow water meadow"),
      r("wildflowers", "the wildflowers", "kneel among the crimson and violet flowers on the slope", "wildflowers crimson violet gold meadow slope"),
      secret("orange-butterfly", "a butterfly on the stone", "stand still until the butterfly opens its wings on the warm stone", "butterfly stone warm silence stillness flowers"),
    ],
    book: 1,
    loreIds: ["many-colored", "pliocene-world", "elizabeth-orme", "claude-majewski", "bryan-mercy", "stein-olsen", "annamaria-roccaro"],
  },
  {
    id: "rhone",
    name: "The Rhône Rapids",
    short: "Rhône Rapids",
    subtitle: "bubble boats · the tilted river · limestone gorge",
    kind: "rapids",
    x: 0.1,
    y: 0.8,
    neighbors: ["gate", "manycolored"],
    seed: "rhone rapids river boat bubble panels gorge limestone foam cliffs prisoners spray",
    lore: "i hold the rail of the bubble boat as the rhone throws us down its tilted bed between white limestone cliffs.",
    accent: "#9fe0e0",
    climate: "spray · roaring water",
    npc: NPC(
      "a shaken passenger",
      "a shaken passenger holding on inside the bubble boat",
      "the river drops one meter in every five and the rocks hammer it white and the tanu say this is the only road to the capital and nobody who rides it is ever the same."
    ),
    relics: [
      r("bubble-boat", "the bubble boat", "brace against the clear panels as the boat leaps the white water", "boat bubble panels rapids foam river spray"),
      r("gorge-falls", "the waterfall in the gorge", "watch the waterfall pour into the gorge ahead", "waterfall gorge cliffs limestone mist river"),
      r("light-shafts", "shafts of light in the gorge", "look up at the light pouring down between the limestone walls", "light shafts gorge limestone cliffs forest mist"),
      secret("foam-pocket", "a pocket in the foam", "stand still and look into the quiet pocket behind the big rock", "foam rock pocket river silence stillness spray"),
    ],
    book: 1,
    loreIds: ["rhone-descent", "lady-epone", "aiken-drum", "felice-landry", "richard-voorhees", "operancy"],
  },
];

/** Fold the patches and the new places into the original nine. */
export function applyExpansion(base: WorldLocation[]): WorldLocation[] {
  const patched = base.map((loc) => {
    const p = PATCHES[loc.id];
    if (!p) return loc;
    const { relics, ...rest } = p;
    return { ...loc, ...rest, relics: [...loc.relics, ...(relics ?? [])] };
  });
  return [...patched, ...NEW_PLACES];
}
