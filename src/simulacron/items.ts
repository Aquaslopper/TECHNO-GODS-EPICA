// ═══════════════════════════════════════════════════════════════════════════
//  THE SATCHEL — what can be found.
//
//  Every relic gives up one thing the first time it is examined. A few more
//  come from voices and from the secrets that only stillness reveals. Some
//  belong to a set; completing a set rewards a fragment of its own.
// ═══════════════════════════════════════════════════════════════════════════

export type ItemKind =
  | "shard" | "page" | "token" | "leaf" | "blade" | "shell" | "lamp" | "device"
  | "cross" | "coin" | "cloth" | "stone" | "bone" | "torc" | "wood";

export type SetId = "torcs" | "tombs" | "pilgrims" | "groupgreen";

export interface Item {
  id: string;
  /** relic id, or `npc:<place>` for something given by a voice */
  source: string;
  name: string;
  kind: ItemKind;
  blurb: string;
  set?: SetId;
  slot?: string;
}

export interface ItemSet {
  id: SetId;
  title: string;
  subtitle: string;
  book: 0 | 1 | 2;
  total: number;
  reward: string;
}

export const SETS: ItemSet[] = [
  {
    id: "torcs",
    title: "The Three Torcs",
    subtitle: "grey, gold and silver · three ranks of one captivity",
    book: 1,
    total: 3,
    reward:
      "grey for the hands that carry, silver for the minds that are leashed, gold for the lords who hold the other end. i lay the three side by side and none of them is warm.",
  },
  {
    id: "tombs",
    title: "The Six Tombs",
    subtitle: "one mark from each monument of the valley",
    book: 2,
    total: 6,
    reward:
      "six marks, six doors, all of them opening backward. the valley hums once, low and in tune, and for a moment i feel the whole row of tombs lean toward me like a held breath.",
  },
  {
    id: "pilgrims",
    title: "The Seven Pilgrims",
    subtitle: "one token for each who walked to the Tombs",
    book: 2,
    total: 7,
    reward:
      "seven small things from seven lives, and when i hold them together i hear a faint rhyme from a story older than all of us, the one about the road and the wizard at the end of it.",
  },
  {
    id: "groupgreen",
    title: "Group Green",
    subtitle: "eight exiles who went through together",
    book: 1,
    total: 8,
    reward:
      "eight keepsakes, eight reasons to leave. spread on the ground they make a kind of map, and every road on it begins at a gate that only opens one way.",
  },
];

const it = (
  source: string,
  name: string,
  kind: ItemKind,
  blurb: string,
  set?: SetId,
  slot?: string
): Item => ({ id: source, source, name, kind, blurb, set, slot });

export const ITEMS: Item[] = [
  // ── The Rift ──
  it("obsidian-seam", "A shard of the seam", "shard", "A splinter of black volcanic glass with a hairline of cold light still caught inside."),
  it("survey-stake", "Brass survey plumb", "device", "A small brass plumb bob, green with age, that still hangs a little off true."),
  it("shrike-shadow", "A razor-cut flake", "blade", "A flake of basalt sliced so cleanly that it rings when tapped."),
  it("ammonite", "Ammonite whorl", "shell", "A palm-sized spiral from a sea that left six million years ago."),
  it("rib-bones", "A pale rib", "bone", "A long curved bone, light as driftwood, from something the seabed has kept."),
  // ── The Pliocene Cliffs ──
  it("chronos-parapet", "A chip of the parapet", "stone", "Worn smooth by wind and by many hands that leaned on it to look down."),
  it("windwagon-spar", "Splinter of a windwagon spar", "wood", "Grey, hard and carved with a pilgrim's tally of days."),
  it("chronos-keep", "Lamp wick from the Keep", "lamp", "A stub of wick that still smells of tallow and of cold stone corridors."),
  it("valley-lights", "A bottled glint", "shard", "A pinprick of light from the valley below that stayed in my pocket."),
  // ── The White Silver Plain ──
  it("salt-crust", "Shell in salt", "shell", "A spiral shell locked in a shard of white crust, bright as bone."),
  it("horizon-cairn", "A grey cairn stone", "stone", "One stone from the cairn, warm from the sun and heavy for its size."),
  it("honeycomb-coral", "Honeycomb coral", "shell", "A piece of pale fossil coral pierced with a thousand small doors."),
  it("mirror-sun", "A coin of light", "coin", "A disc of salt that holds the low sun like a coin."),
  // ── Khersitorn ──
  it("hidden-iron", "A wrapped iron chisel", "blade", "Dull iron in oiled wool: blood-metal, kept for the night it is needed."),
  it("grey-collar", "A grey torc", "torc", "Dead and cold, it gives no power, only obedience.", "torcs", "Grey"),
  it("poet-folio", "A charred canto page", "page", "The ink has bled into the salt stains, but the margins still hold a poet's furious corrections."),
  it("far-beasts", "Tooth of a great beast", "bone", "Yellow, ridged, longer than my hand. The shoreline herds leave them behind."),
  it("pelt-bundle", "Oiled wool bundle", "cloth", "Inside are three lengths of iron wire, hidden by someone saving them for a better night."),
  // ── The Valley of the Time Tombs ──
  it("sphinx-corridor", "Sphinx rubbing", "page", "A charcoal rubbing of a doorway that did not stay where it was.", "tombs", "The Sphinx"),
  it("crystal-monolith", "Crystal splinter", "shard", "It is cold and slightly green, and warms in my fist as if it were listening.", "tombs", "The Crystal Monolith"),
  it("jade-tomb", "Jade lintel rubbing", "page", "The green stone's pattern, taken in charcoal, shifts a little when I look away.", "tombs", "The Jade Tomb"),
  it("obelisk", "Obelisk shadow-print", "page", "A paper print of a shadow that points the wrong way.", "tombs", "The Obelisk"),
  it("stone-bridge", "Pebble from the bridge", "stone", "Smooth, grey, and always a few degrees colder than the hand that holds it."),
  // ── Guderian's Gate ──
  it("gate-arch", "A flake of gate alloy", "shard", "Dull metal that remembers a single jump and nothing else."),
  it("gateway-ledger", "A page of the sorting ledger", "page", "A damp page of names under three headings: gold, silver and grey."),
  it("cliff-statue", "An olive-stone rosary", "token", "Ten small beads on a thread, worn pale by someone's thumb.", "groupgreen", "Annamaria Roccaro"),
  it("river-glint", "River pebble", "stone", "Picked up from the stair, from a river that is only a thread far below."),
  // ── Drowned Muriah ──
  it("sunken-gold", "A golden torc", "torc", "Bent, salt-crusted and heavier than gold should be. It wakes minds, and it holds them.", "torcs", "Gold"),
  it("firvulag-banner", "A rusted iron pin", "blade", "A forest people's pin, brown with salt. Iron is blood-metal to the Firvulag."),
  it("mosaic-knight", "A gold tessera", "coin", "A single square of gilded glass from the cuirass of a knight in the mosaic."),
  it("far-towers", "Haze glass", "shard", "A sliver of sea glass that holds the far towers inside it."),
  // ── The Cleft under the Tau-Field ──
  it("cruciform-mark", "Cruciform rubbing", "cross", "A rubbing of the pale cross in the wall. It is warm, and I do not like how warm.", "pilgrims", "Lenar Hoyt"),
  it("old-earth-core", "A farcaster shard", "device", "A dead glassy chip of Old Earth technology, from before the big mistake."),
  it("ruined-bridge", "A bridge rivet", "device", "Orange with age, and cold. It holds the shape of the hand that hammered it."),
  it("lamp-falls", "A vial of falling water", "shard", "Water from the white thread of the falls, kept in a stoppered glass."),
  // ── The Tree of Pain ──
  it("shrike-still", "The Shrike's reflection", "shard", "A mirror chip in which something four-armed stands just behind my shoulder."),
  it("iron-tree", "Curl of iron bark", "blade", "A strip of grey metal bark, bright along one edge, cold along the other."),
  it("thorn-shard", "A chrome thorn", "blade", "A long bright thorn. It does not reflect me; it reflects only the thorns."),
  it("shrike-palace", "A palace thorn", "blade", "A needle of dark metal from the ruined towers where the red sun goes down.", "tombs", "The Shrike Palace"),
  it("red-sun", "A time-bent armour shard", "shard", "A chip of mirror-bright armour that shows the next second of whatever it looks at.", "pilgrims", "Fedmahn Kassad"),
  // ── The Treeship ──
  it("crystal-canopy", "Sail crystal", "shard", "A leaf of crystal from the canopy, still faintly humming with the light of a far sun."),
  it("heartwood-door", "A heartwood splinter", "wood", "Warm as a living hand. It smells of rain on a forest that was left behind.", "pilgrims", "Het Masteen"),
  it("blue-world", "A leaf from the blue world", "leaf", "Pressed between two pages, green and flawless, from a planet turning below."),
  it("drifting-galaxy", "A grain of starlight", "coin", "A single bright grain that does not weigh anything at all."),
  // ── The Farcaster Hall ──
  it("beach-portal", "A pressed sea flower", "leaf", "Bleached, with sand still in its folds, from a beach that was a copy of Old Earth.", "pilgrims", "Brawne Lamia"),
  it("snow-portal", "A snowflake that stayed", "shard", "It will not melt, and does not seem to know which world it belongs to."),
  it("city-portal", "A neon-wet ticket", "page", "A transit slip from a rainy street. The ink runs, but the destination is still readable."),
  it("forest-portal", "A glowing spore", "leaf", "A seed that glows faintly green in the dark, and clings to my sleeve."),
  it("hegemony-banner", "A diplomat's seal", "token", "A small blue seal of the Hegemony, worn smooth by a thumb that never stopped worrying at it.", "pilgrims", "The Consul"),
  // ── The City of Poets ──
  it("poet-statue", "An ivy leaf", "leaf", "Dark and glossy, taken from the cheek of a stone poet."),
  it("red-banner", "A thread of the red banner", "cloth", "Faded crimson, from a court that no longer holds any court."),
  it("scattered-pages", "A page of the Cantos", "page", "Two lines of verse, crossed out and written again, and crossed out again.", "pilgrims", "Martin Silenus"),
  it("dry-fountain", "A coin from the fountain", "coin", "Dull bronze, thrown by someone who wished for the poem to be finished."),
  it("loose-page", "The page that never fell", "page", "Blank on the front and written on the back, in a hand i almost recognise."),
  // ── The Barge Benares ──
  it("patchwork-sail", "A sail patch", "cloth", "A square of faded orange sailcloth, stitched with a sailor's neat cross."),
  it("barge-lanterns", "Lantern glass", "lamp", "Amber glass from a cabin lantern, warm from the flame it kept."),
  it("river-manta", "Fibre of the tow rope", "cloth", "Coarse, wet, and smelling of river and tireless animals."),
  it("sun-path", "Gold from the water", "coin", "A coin of sunset that lasts only as long as i do not look at it."),
  // ── The Sea of Grass ──
  it("windwagon-sails", "White sailcloth", "cloth", "A torn corner of the windwagon's sail, stiff with wind."),
  it("iron-wheel", "A wheel spoke", "wood", "Dark, polished by a hundred crossings, and humming faintly."),
  it("grass-waves", "A seed head", "leaf", "A gold plume from the sea of grass. It leans toward the wind that is not there."),
  it("bridle-peaks", "Peak glass", "shard", "A sliver of clear quartz that shows the far mountains upside down."),
  it("npc:grass", "A small yellow blanket", "cloth", "Hand-knitted, too small for any age, kept by a scholar who cannot put it down.", "pilgrims", "Sol Weintraub"),
  // ── The Tesla Grove ──
  it("tesla-tree", "A strip of charged bark", "wood", "Every hair on my arm lifts toward it, and a blue spark jumps if I breathe on it."),
  it("branch-lightning", "A fulgurite", "shard", "A glassy tube fused from sand by lightning, still faintly warm."),
  it("cave-tombs", "Cave Tombs soot", "stone", "Black powder from the cave mouth. It smells of a place that has not been opened.", "tombs", "The Cave Tombs"),
  it("glowing-stream", "A glowing pebble", "stone", "A river stone that holds the light of the storm long after the storm has passed."),
  // ── Muriah ──
  it("tanu-banner", "A banner thread of the court", "cloth", "Blue and gold thread, fine as hair, from a court that never doubted itself."),
  it("golden-palace", "A flake of gilded dome", "coin", "A scrap of thin gold leaf, bright as a promise and as light."),
  it("chaliko-claws", "A chaliko claw", "bone", "Curved, heavy, the length of my hand. It is smoother than it looks."),
  it("palace-guard", "A guard's bronze button", "token", "Stamped with a tower and a star, and polished by a hundred sleeves."),
  // ── Finiah ──
  it("obsidian-ogre", "An obsidian blade", "blade", "Black glass, knapped to an edge that sings when I draw it across my nail."),
  it("city-banner", "A scrap of burnt banner", "cloth", "Black cloth edged in char, with the pale half of an emblem still showing."),
  it("assault-ladders", "An iron spike", "blade", "A ladder spike, cold and heavy, wrapped in wool to keep it quiet.", "groupgreen", "Richard Voorhees"),
  it("burning-tower", "A silver torc, cracked", "torc", "Its control coil is burned out. Whoever wore it was stronger than the metal.", "torcs", "Silver"),
  // ── The Many-Colored Land ──
  it("mammoth-herd", "A broken drill tooth", "device", "A carbide tooth, chipped, from a driller's kit that outlasted its owner's old life.", "groupgreen", "Stein Olsen"),
  it("red-balloon", "A scrap of balloon silk", "cloth", "Red and gold, thin as breath, carrying the smell of a morning that went well.", "groupgreen", "Elizabeth Orme"),
  it("deer-herd", "A bone whistle", "bone", "Small and yellow, made for calling animals, which come.", "groupgreen", "Felice Landry"),
  it("wildflowers", "A fossil tooth", "bone", "Wrapped in a handkerchief, still pressed in a careful hand: someone's sample from the fossil zoo.", "groupgreen", "Claude Majewski"),
  it("orange-butterfly", "A pressed page of verse", "page", "An old poem about a lady sweet and kind, copied out in a lover's handwriting.", "groupgreen", "Bryan Grenfell"),
  // ── The Rhône Rapids ──
  it("bubble-boat", "A bubble panel chip", "shard", "A clear fragment that bends the white water into slow ripples."),
  it("gorge-falls", "Mist in a bottle", "shard", "A little glass with a cold cloud inside it, still moving."),
  it("light-shafts", "A glowing limestone chip", "stone", "White and warm, with the light of the gorge still caught in it."),
  it("foam-pocket", "A scrawled joke", "page", "A scrap of paper with a joke written on it, in a hand that never took anything seriously.", "groupgreen", "Aiken Drum"),
];

export const ITEM_BY_SOURCE: Record<string, Item> = Object.fromEntries(ITEMS.map((i) => [i.source, i]));
