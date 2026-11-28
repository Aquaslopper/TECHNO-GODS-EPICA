// Turns the simulacron's lowercase stream into readable book typography.
// The engine's output is never changed; this is a display layer only.

const PROPER: Record<string, string> = {
  "rift of ophiuchus-prime": "Rift of Ophiuchus-Prime",
  "rift of ophiuchus": "Rift of Ophiuchus",
  ophiuchus: "Ophiuchus",
  "white silver plain": "White Silver Plain",
  "pliocene cliffs": "Pliocene Cliffs",
  pliocene: "Pliocene",
  "keep chronos": "Chronos Keep",
  "chronos keep": "Chronos Keep",
  "pilgrims rest": "Pilgrims' Rest",
  "sea of grass": "Sea of Grass",
  "bridle range": "Bridle Range",
  "proto rhine": "Proto-Rhine",
  "black forest": "Black Forest",
  "field of gold": "Field of Gold",
  "many colored land": "Many-Colored Land",
  hoolie: "Hoolie",
  benares: "Benares",
  tesla: "Tesla",
  jacktown: "Jacktown",
  hegira: "Hegira",
  vosges: "Vosges",
  balearic: "Balearic",
  aven: "Aven",
  nionel: "Nionel",
  denali: "Denali",
  acadie: "Acadie",
  gibraltar: "Gibraltar",
  thagdal: "Thagdal",
  "eadone sciencemaster": "Eadone Sciencemaster",
  velteyn: "Velteyn",
  epone: "Epone",
  creyn: "Creyn",
  nodonn: "Nodonn",
  yeochee: "Yeochee",
  "pallol one-eye": "Pallol One-Eye",
  pallol: "Pallol",
  sugoll: "Sugoll",
  lene: "Lene",
  "mercedes lamballe": "Mercedes Lamballe",
  "annamaria roccaro": "Annamaria Roccaro",
  "claude majewski": "Claude Majewski",
  "richard voorhees": "Richard Voorhees",
  "stein olsen": "Stein Olsen",
  "meina gladstone": "Meina Gladstone",
  "tau ceti center": "Tau Ceti Center",
  "marc remillard": "Marc Remillard",
  "het masteen": "Het Masteen",
  "john muir": "John Muir",
  "sad king billy": "Sad King Billy",
  "paul dure": "Paul Duré",
  "elizabeth orme": "Elizabeth Orme",
  "bryan grenfell": "Bryan Grenfell",
  "felice landry": "Felice Landry",
  "aiken drum": "Aiken Drum",
  "brawne lamia": "Brawne Lamia",
  "fedmahn kassad": "Fedmahn Kassad",
  "lenar hoyt": "Lenar Hoyt",
  "martin silenus": "Martin Silenus",
  "sol weintraub": "Sol Weintraub",
  "rachel weintraub": "Rachel Weintraub",
  "city of poets": "City of Poets",
  "time tombs": "Time Tombs",
  "guderian's gate": "Guderian's Gate",
  guderian: "Guderian",
  "castle gateway": "Castle Gateway",
  "tau field": "Tau-field",
  "old earth": "Old Earth",
  "tree of pain": "Tree of Pain",
  "lord of pain": "Lord of Pain",
  shrike: "Shrike",
  muriah: "Muriah",
  finiah: "Finiah",
  khersitorn: "Khersitorn",
  mediterranean: "Mediterranean",
  atlantic: "Atlantic",
  rhone: "Rhône",
  tanu: "Tanu",
  firvulag: "Firvulag",
  duat: "Duat",
  yggdrasil: "Yggdrasill",
  hyperion: "Hyperion",
  hegemony: "Hegemony",
  technocore: "TechnoCore",
  ousters: "Ousters",
  ouster: "Ouster",
  worldweb: "WorldWeb",
  sphinx: "Sphinx",
  "jade tomb": "Jade Tomb",
  "crystal monolith": "Crystal Monolith",
  bikura: "Bikura",
  "merlin's sickness": "Merlin's Sickness",
  silenus: "Silenus",
  kassad: "Kassad",
  moneta: "Moneta",
  lamia: "Lamia",
  keats: "Keats",
  weintraub: "Weintraub",
  rachel: "Rachel",
  felice: "Felice",
  brede: "Brede",
  valerius: "Valerius",
  "church of final atonement": "Church of the Final Atonement",
  "group green": "Group Green",
};

const PROPER_RE = new RegExp(
  "\\b(" +
    Object.keys(PROPER)
      .sort((a, b) => b.length - a.length)
      .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|") +
    ")\\b",
  "gi"
);

export function proseify(raw: string): string {
  if (!raw) return "";
  let t = raw
    .replace(PROPER_RE, (m) => PROPER[m.toLowerCase()] ?? m)
    .replace(/\bi\b/g, "I");
  // capitalise the start of every sentence
  t = t.replace(/(^|[.!?]\s+)([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase());
  return t;
}

/** Break prose into sentences (keeps the final period on each). */
export function sentences(text: string): string[] {
  const raw = text.split(/(?<=[.!?])\s+/);
  return raw.filter((s) => s.trim().length > 0);
}

/** Visible Break Interval: 8 — group sentences into blocks of eight. */
export function groupSentences(text: string, interval = 8): string[][] {
  const s = sentences(text);
  const out: string[][] = [];
  for (let i = 0; i < s.length; i += interval) out.push(s.slice(i, i + interval));
  return out;
}
