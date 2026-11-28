// ═══════════════════════════════════════════════════════════════════════════
//  THE JOURNEY — eleven chapters, taken in any order.
//
//  Each chapter is a handful of small objectives. The simulacron points to the
//  first unfinished chapter, but nothing stops you from wandering off to
//  collect a set or follow a river. Completing one writes a fragment.
// ═══════════════════════════════════════════════════════════════════════════

import type { Journey } from "./useJourney";
import { ITEMS, SETS, type SetId } from "./items";

export interface JourneyView {
  j: Journey;
  items: Set<string>;
}

export interface Objective {
  text: string;
  done: (v: JourneyView) => boolean;
}

export interface Chapter {
  id: string;
  numeral: string;
  title: string;
  hint: string;
  book: 0 | 1 | 2;
  objectives: Objective[];
  reward: string;
  /** codex fragments written when the chapter is finished */
  lore?: string[];
}

const visit = (id: string, label: string): Objective => ({
  text: `Walk to ${label}`,
  done: (v) => v.j.visited.includes(id),
});
const relic = (id: string, label: string): Objective => ({
  text: label,
  done: (v) => v.j.relics.includes(id),
});
const heard = (id: string, label: string): Objective => ({
  text: label,
  done: (v) => v.j.heard.includes(id),
});
const fullSet = (id: SetId): Objective => {
  const s = SETS.find((x) => x.id === id)!;
  return {
    text: `Complete ${s.title} (${s.total})`,
    done: (v) => ITEMS.filter((i) => i.set === id).every((i) => v.items.has(i.id)),
  };
};

export const CHAPTERS: Chapter[] = [
  {
    id: "waking",
    numeral: "I",
    title: "The Waking",
    hint: "Begin where the dream ends.",
    book: 0,
    objectives: [
      relic("obsidian-seam", "Trace the hairline of light in the Rift"),
      relic("survey-stake", "Measure the drift with the brass plumb"),
      heard("rift", "Listen to the hum in the seam"),
    ],
    reward: "the seam keeps its light for whoever kneels beside it, and for a moment i am not sure which of us is the instrument.",
  },
  {
    id: "valley",
    numeral: "II",
    title: "The Valley of the Four",
    hint: "The Sphinx, the Jade Tomb, the Crystal Monolith and the Obelisk.",
    book: 2,
    objectives: [
      visit("tombs", "the Valley of the Time Tombs"),
      relic("sphinx-corridor", "Stand at the shifting doorway of the Sphinx"),
      relic("jade-tomb", "Brush the dust from the Jade Tomb"),
      relic("crystal-monolith", "Press a palm to the Crystal Monolith"),
      relic("obelisk", "Stand in the Obelisk's shadow"),
    ],
    reward: "four monuments, four doors, and all of them opening toward a time that has not happened yet. the valley breathes in, and does not breathe out.",
  },
  {
    id: "pilgrims-road",
    numeral: "III",
    title: "The Pilgrim's Road",
    hint: "Barge, windwagon, tramcar and keep: the long way to the Tombs.",
    book: 2,
    objectives: [
      visit("benares", "the barge Benares"),
      visit("grass", "the Sea of Grass"),
      visit("cliff", "Chronos Keep and the cliffs"),
      visit("poets", "the City of Poets"),
    ],
    reward: "river, grass, mountain and ruin. i have walked the whole road the pilgrims took, and each stage of it was a story told so that nobody had to travel in silence.",
  },
  {
    id: "exile-road",
    numeral: "IV",
    title: "The Exile's Road",
    hint: "From the Gate to the Many-Colored Land, as Group Green went.",
    book: 1,
    objectives: [
      visit("gate", "Guderian's Gate"),
      visit("rhone", "the Rhône Rapids"),
      visit("manycolored", "the Many-Colored Land"),
      visit("khersitorn", "Khersitorn"),
    ],
    reward: "gate, river, meadow and fire. i walked it the way they were walked, down through the foam and out into more colors than any one of us had been told to expect.",
  },
  {
    id: "three-torcs",
    numeral: "V",
    title: "Gold, Silver and Grey",
    hint: "Find all three torcs.",
    book: 1,
    objectives: [fullSet("torcs")],
    reward: SETS.find((s) => s.id === "torcs")!.reward,
  },
  {
    id: "city-fire",
    numeral: "VI",
    title: "The City and the Fire",
    hint: "Muriah shines. Finiah burns. Between them lies the plain.",
    book: 1,
    objectives: [
      visit("muriah", "Muriah, the golden city"),
      visit("plain", "the White Silver Plain"),
      visit("finiah", "Finiah, on the night it burns"),
      relic("obsidian-ogre", "Watch the ogre on the wall"),
    ],
    reward: "the capital's bright lie and the barium city's red truth. between them i learn that both were made of the same collar and the same hope.",
  },
  {
    id: "under-cross",
    numeral: "VII",
    title: "Under the Cross",
    hint: "The cleft, the grove and the parasite that remembers.",
    book: 2,
    objectives: [
      visit("taufield", "the cleft under the Tau-Field"),
      visit("tesla", "the Tesla Grove"),
      relic("cruciform-mark", "Light the cross on the wall"),
      relic("cave-tombs", "Look into the mouth of the Cave Tombs"),
    ],
    reward: "a cross that rebuilds you, a tree that burns you, and a priest who found out that mercy was sometimes the same thing as dying. i leave the lamp lit for him.",
  },
  {
    id: "seven",
    numeral: "VIII",
    title: "The Seven",
    hint: "One token for each pilgrim.",
    book: 2,
    objectives: [fullSet("pilgrims")],
    reward: SETS.find((s) => s.id === "pilgrims")!.reward,
  },
  {
    id: "eight",
    numeral: "IX",
    title: "The Eight",
    hint: "One keepsake for each of Group Green.",
    book: 1,
    objectives: [fullSet("groupgreen")],
    reward: SETS.find((s) => s.id === "groupgreen")!.reward,
  },
  {
    id: "six",
    numeral: "X",
    title: "The Six Tombs",
    hint: "A mark from every tomb, even the ones you cannot enter.",
    book: 2,
    objectives: [fullSet("tombs")],
    reward: SETS.find((s) => s.id === "tombs")!.reward,
  },
  {
    id: "thorn-tree",
    numeral: "XI",
    title: "The Thorn Tree",
    hint: "Stand before the Shrike, and then sleep.",
    book: 2,
    objectives: [
      visit("tree", "the Tree of Pain"),
      relic("shrike-still", "Stand motionless before the Shrike"),
      { text: "Sleep, and dream", done: (v) => v.j.dreams > 0 },
    ],
    reward: "the thorn tree does not hunt and does not wait. it is simply there at the end of every road, and i have walked every road, and i am still here.",
  },
];

export function chapterDone(c: Chapter, v: JourneyView): boolean {
  return c.objectives.every((o) => o.done(v));
}

export function chapterProgress(c: Chapter, v: JourneyView): [number, number] {
  return [c.objectives.filter((o) => o.done(v)).length, c.objectives.length];
}

// Finishing a chapter writes a fragment of its own into the codex.
const CHAPTER_LORE: Record<string, string[]> = {
  waking: ["void-signal"],
  "pilgrims-road": ["cybrids"],
  "exile-road": ["long-memory"],
  "three-torcs": ["collars"],
  "city-fire": ["earth-radiation"],
  "thorn-tree": ["iron-and-thorn"],
};
for (const ch of CHAPTERS) ch.lore = CHAPTER_LORE[ch.id];
