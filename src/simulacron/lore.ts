// ═══════════════════════════════════════════════════════════════════════════
//  THE TWO BOOKS OF THE SIMULACRON
//  Book I  — The Many-Colored Land (Julian May, 1981 · Saga of Pliocene Exile)
//  Book II — Hyperion (Dan Simmons, 1989 · Hyperion Cantos)
//
//  In the simulacron's history coordinates, both worlds converge:
//    Old_Earth / The Metapsychic Rebellion / The Closing of the Tau-Field /
//    The One-Way Exile through Guderian's Gate /
//    Pliocene_Epoch: Age of the Golden Torc and the Silver Torc and the Grey /
//    Hegemony_Convergence: The Shrike's Descent / The Flooding of the
//    Mediterranean Basin / The Opening of the Time Tombs within the
//    Pliocene Rift / The Tanu as Techno-Gods.
// ═══════════════════════════════════════════════════════════════════════════

export interface LoreBook {
  id: 1 | 2;
  title: string;
  author: string;
  year: number;
  epigraph: string;
  blurb: string;
}

export const BOOKS: LoreBook[] = [
  {
    id: 1,
    title: "The Many-Colored Land",
    author: "Julian May",
    year: 1981,
    epigraph: "the gate admits and does not return.",
    blurb:
      "Misfits of the Galactic Milieu flee six million years back through Professor Guderian's one-way time gate into Earth's Pliocene Epoch. Expecting empty wilderness, they find proto-Europe ruled by two warring alien peoples from Duat: the knightly Tanu—techno-gods whose golden, silver, and grey torcs unlock or enslave metapsychic power—and the operant, forest-dwelling Firvulag. Iron is blood-metal to both. Free Lowlives gather in the wild, Group Green splits at Castle Gateway, Finiah burns, and beneath the closing Tau-field and the coming flood of the dry Mediterranean basin, the old ages turn to salt.",
  },
  {
    id: 2,
    title: "Hyperion",
    author: "Dan Simmons",
    year: 1989,
    epigraph: "see you later, alligator.",
    blurb:
      "On the rim world Hyperion, beyond the WorldWeb farcasters of the Hegemony of Man and the hidden schemes of the TechnoCore, six anti-entropic Time Tombs drift backward through time—the Sphinx, the Jade Tomb, the Crystal Monolith, the Obelisk, the Cave Tombs, and the Shrike Palace. Around them stalks the Shrike, a four-armed creature of chrome thorns and bloodless speed, Lord of Pain, tending the Tree of Pain. As the Ouster swarms close in and Old Earth lies lost, seven pilgrims travel past Keep Chronos and the City of Poets to face the tombs as they begin to open.",
  },
];

export type LoreKind = "place" | "person" | "faction" | "artifact" | "event";

export interface LoreEntry {
  id: string;
  title: string;
  kind: LoreKind;
  book: 1 | 2 | 0; // 1 = Many-Colored Land, 2 = Hyperion, 0 = convergence
  text: string;
  tags: string[];
}

export const LORE: LoreEntry[] = [
  // ── Book I: The Many-Colored Land (Julian May) ─────────────────────────
  {
    id: "guderian-gate",
    title: "Guderian's Gate",
    kind: "place",
    book: 1,
    text:
      "Built in Lyons by Professor Théo Guderian in 2034, the fixed-focus time tunnel sends travelers six million years back into the Rhône valley of the Pliocene. Nothing can return alive—objects sent back age six million years in transit. Madame Guderian kept the passage open for the misfits of the twenty-second century until she went through herself.",
    tags: ["one-way exile", "rhône", "2110", "pliocene"],
  },
  {
    id: "tanu",
    title: "The Tanu (Techno-Gods)",
    kind: "faction",
    book: 1,
    text:
      "Tall, handsome exiles from the Duat Galaxy who call themselves knights and rule the Pliocene through mental amplification collars called torcs. Metapsychically latent by nature and weakened in fertility by Earth's background radiation, they capture human exiles as laborers, retainers, and breeding stock, presiding from Muriah.",
    tags: ["duat", "torcs", "muriah", "grand combat"],
  },
  {
    id: "firvulag",
    title: "The Firvulag",
    kind: "faction",
    book: 1,
    text:
      "The dwarfish, hardy dimorphic cousins of the Tanu, driven by the same ancient battle-religion. Unlike the Tanu, the Firvulag are naturally operant without torcs—masters of illusion and terror who dwell in the northern forests under King Yeochee, while the peaceful Howlers shelter in the Vosges.",
    tags: ["operant", "illusions", "howlers", "yeochee"],
  },
  {
    id: "torcs",
    title: "Golden, Silver, and Grey Torcs",
    kind: "artifact",
    book: 1,
    text:
      "Collars forged by the Tanu to awaken or subdue the mind. Gold torcs grant full metapsychic operancy with no compulsion; silver torcs amplify while preserving the pleasure-pain override; grey torcs give no power and bind human laborers in obedience. Three metals marking three ranks of one captivity.",
    tags: ["golden torc", "silver torc", "grey torc", "collar"],
  },
  {
    id: "lowlives",
    title: "The Free Lowlives",
    kind: "faction",
    book: 1,
    text:
      "Escaped and untamed human exiles who refused the collar and slipped into the wild margins. Carrying hidden iron—deadly blood-metal to both Tanu and Firvulag—they raid slaver convoys, shelter survivors from Castle Gateway, and survive in mixed outposts like Khersitorn.",
    tags: ["blood-metal", "finiah", "khersitorn", "iron"],
  },
  {
    id: "group-green",
    title: "Group Green & the Exiles",
    kind: "person",
    book: 1,
    text:
      "Eight travelers who walked through Guderian's Gate together in 2110: Elizabeth Orme the damaged Grand Master Metapsychic, Aiken Drum the brilliant trickster, Bryan Grenfell searching for Mercy, Stein Oleson, Felice Landry, Claude Majewski, Richard Voorhees, and Sister Amerie. Split at Castle Gateway, their division reshaped both coasts of the Pliocene.",
    tags: ["elizabeth", "aiken drum", "bryan", "felice", "stein"],
  },
  {
    id: "metapsychic-rebellion",
    title: "Metapsychic Rebellion & Tau-Field",
    kind: "event",
    book: 1,
    text:
      "The shadow of Marc Remillard's rebellion in the Galactic Milieu and the closing of the tau-field—the psi-dampening barrier left behind in the memory of exiles. When the tau-field closes over the rift, even operant minds fall quiet and only physical sensation remains.",
    tags: ["milieu", "remillard", "tau-field", "operant"],
  },
  {
    id: "mediterranean-flood",
    title: "The Flooding of the Mediterranean Basin",
    kind: "event",
    book: 1,
    text:
      "During the Pliocene, the Mediterranean was a dry salt plain where the Tanu capital of Muriah stood and where the annual Grand Combat gathered. When the weak stone wall at the western strait broke, the Atlantic poured in—drowning Muriah, turning the plain into a petrified seabed and leaving salt and broken stone along the rift.",
    tags: ["muriah", "petrified seabed", "grand combat", "flood"],
  },

  // ── Book II: Hyperion (Dan Simmons) ────────────────────────────────────
  {
    id: "shrike",
    title: "The Shrike (Lord of Pain)",
    kind: "person",
    book: 2,
    text:
      "Three meters of chrome steel, four arms, razor spines, and eyes like burning rubies. Moving unbound through time tides around the Time Tombs, the Shrike kills at impossible speed—or impales its chosen victims alive upon a colossal metallic Tree of Pain. Worshipped by the Church of the Final Atonement and feared across the Hegemony.",
    tags: ["tree of pain", "lord of pain", "blades", "pilgrimage"],
  },
  {
    id: "time-tombs",
    title: "The Time Tombs",
    kind: "place",
    book: 2,
    text:
      "Six towering monuments—the Sphinx, the Jade Tomb, the Crystal Monolith, the Obelisk, the Cave Tombs, and the Shrike Palace—wrapped in anti-entropic fields that drive them backward through time from the distant future. As the time tides swell and their doors begin to open, memory loosens and time flows unevenly across the valley.",
    tags: ["sphinx", "jade tomb", "monolith", "anti-entropic"],
  },
  {
    id: "sphinx-rachel",
    title: "The Sphinx & Merlin's Sickness",
    kind: "artifact",
    book: 2,
    text:
      "A stone monument with shifting corridors and geometrically impossible arches. While excavating inside the Sphinx, young archaeologist Rachel Weintraub was struck by an anti-entropic surge that reversed her aging one day each time she slept—erasing a day of memory on every waking. Her father Sol Weintraub carried her back to the tombs to confront the riddle.",
    tags: ["rachel", "sol weintraub", "archaeology", "erasure"],
  },
  {
    id: "cruciform",
    title: "The Cruciform & the Bikura",
    kind: "artifact",
    book: 2,
    text:
      "Discovered by exiled Jesuit archaeologist Father Paul Duré in the labyrinth beneath the Cleft among the regressive Bikura, and later borne in agony by Father Lenar Hoyt. The cross-shaped parasite buries threads into the flesh and resurrects its dead host endlessly—at the price of mind, identity, and peace.",
    tags: ["paul duré", "lenar hoyt", "bikura", "cleft"],
  },
  {
    id: "pilgrims",
    title: "The Seven Pilgrims",
    kind: "faction",
    book: 2,
    text:
      "Chosen by the Shrike Church and Hegemony on the eve of war aboard the Templar treeship Yggdrasil: Father Lenar Hoyt, Colonel Fedmahn Kassad (drawn by Moneta across battlefields and time), poet Martin Silenus from the ruined City of Poets, scholar Sol Weintraub, detective Brawne Lamia bearing Johnny Keats's cybrid consciousness, Templar Het Masteen, and the Consul.",
    tags: ["kassad", "moneta", "silenus", "lamia", "keats", "consul"],
  },
  {
    id: "hegemony-ousters",
    title: "Old Earth, the Hegemony & the Ousters",
    kind: "faction",
    book: 2,
    text:
      "Four centuries after Old Earth perished in the Big Mistake, humanity spans the WorldWeb via instantaneous farcasters overseen by the machine intelligences of the TechnoCore—locked in coming war with the star-adapted Ouster swarms who descend upon Hyperion as the Time Tombs open.",
    tags: ["old earth", "worldweb", "farcaster", "technocore", "ousters"],
  },
  {
    id: "city-of-poets",
    title: "Keep Chronos & the City of Poets",
    kind: "place",
    book: 2,
    text:
      "Sad King Billy's abandoned stone colony built in sight of the Time Tombs, where Martin Silenus wrote his Hyperion Cantos until the Shrike slaughtered the colonists, and Keep Chronos carved into the cliff above the valley where windwagons stop before the glowing monoliths.",
    tags: ["martin silenus", "sad king billy", "keep chronos"],
  },

  // ── Convergence in the Simulacron ──────────────────────────────────────
  {
    id: "rift-convergence",
    title: "The Rift of Ophiuchus-Prime",
    kind: "place",
    book: 0,
    text:
      "Where both histories collide: the Time Tombs of Hyperion are opening inside the jagged obsidian cliffs of the Pliocene Rift, above the petrified seabed of the drowned basin and the White Silver Plain. Here grey-torced human exiles and free Lowlives survive in Khersitorn while Valerius walks the anti-entropic seams with trowel and silent breath.",
    tags: ["ophiuchus-prime", "khersitorn", "white silver plain", "valerius"],
  },
];
