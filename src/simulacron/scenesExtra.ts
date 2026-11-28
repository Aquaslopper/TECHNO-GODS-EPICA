// Authored openings for the ten new places. Same rules as scenes.ts: first
// person, no quotes, no asterisks, nothing the simulacron would not say.

import type { ScenePhrases } from "./scenes";

export const EXTRA_PHRASES: Record<string, ScenePhrases> = {
  treeship: {
    at: "the treeship yggdrasill",
    from: "the treeship",
    walk: "follow the lantern walkway out along the great branch of the treeship",
    arrive: [
      "the living trunk rises like a cathedral beside me and its crystal sails drink the light of a far gold sun",
      "a blue green world turns slowly below the branches and small lanterns glow in the bark like windows",
      "robed figures stand along the walkway and the whole tree hums softly as the sails turn",
    ],
    extraLines: [
      "the templar says every ring in the trunk is a year the tree remembers and the forest does not mind the dark between stars because the dark is only another kind of soil.",
      "he tells me the erg turns the light the way a root turns toward water and the tree has never once been afraid of the shrike.",
    ],
  },
  farcaster: {
    at: "the farcaster hall",
    from: "the farcaster hall",
    walk: "step through the tall arches into the farcaster hall",
    arrive: [
      "tall portals line the hall and each one holds a different sky, a white beach, a snow peak, a rain washed city, a green wood",
      "polished marble throws the light of every world back at my feet while robed travelers pass from one doorway to the next",
      "blue banners hang between the doors and far overhead a floating city shines beyond the arches",
    ],
    extraLines: [
      "the traveler says the doors are old gifts from the machines and every world on the web is one step wide and nobody can say who is waiting at the other end.",
      "she tells me the web has no distances any more and that it has taken away the habit of arriving.",
    ],
  },
  poets: {
    at: "the city of poets",
    from: "the city of poets",
    walk: "pick my way up the broken road into the city of poets",
    arrive: [
      "ivy has climbed every statue and torn pages lie across the flagstones under a red sky",
      "a dry fountain stands in the plaza and far beyond the ruins a green monolith burns against the sunset",
      "colonnades lean over the empty court and the wind turns the loose paper over without reading it",
    ],
    extraLines: [
      "the wind says the king dreamed of a city of verse and the city dreamed of nothing and the pages have been learning to speak by themselves ever since.",
      "it says nobody finishes the long poem and nobody is allowed to stop writing it and that this is the only mercy the shrike has ever shown.",
    ],
  },
  benares: {
    at: "the barge benares",
    from: "the barge",
    walk: "step aboard the old barge at the pier and push out upriver",
    arrive: [
      "the patchwork sail fills with evening wind and two great mantas pull the barge through water the color of honey",
      "lanterns glow along the cabin and the far shore is all mist, palm and ruined shrine",
      "pilgrims lean on the rail while the sun lays a road of gold across the river ahead",
    ],
    extraLines: [
      "the pilgrim says the barge was old when the world was young and the mantas have pulled it up this river for so long that they have forgotten they were ever wild.",
      "he tells me every one of us tells a story on this river because nobody wants to arrive carrying only silence.",
    ],
  },
  grass: {
    at: "the sea of grass",
    from: "the sea of grass",
    walk: "climb aboard the windwagon at the edge of the sea of grass",
    arrive: [
      "the windwagon runs before the wind across grass that rolls like water under a sky of towering storm light",
      "white sails lean over the deck and the long waves of the grass break far ahead against a ridge of blue peaks",
      "the wheels hum through the golden stalks and cloaked pilgrims stand silent along the rail",
    ],
    extraLines: [
      "the pilgrim says there is nobody aboard but us and that the wagon has made a hundred crossings by itself and has never once been late for a death.",
      "he tells me the grass remembers every wind and that the bridle range keeps its peaks hidden until we have stopped asking for them.",
    ],
  },
  tesla: {
    at: "the tesla grove",
    from: "the tesla grove",
    walk: "pick my way across wet black rock toward the tesla grove",
    arrive: [
      "giant trees hold the storm in their branches and blue lightning walks from limb to limb above the mist",
      "the air tastes of metal and a dark cave mouth waits in the rock beyond the roots",
      "a single robed figure stands small at the edge of the grove while the ground hums beneath my boots",
    ],
    extraLines: [
      "the figure says the trees give no light of their own and only hand the sky its fire back and that a person can hang in them for a lifetime of lightnings and still be asked to wake.",
      "he tells me the cave beyond the trees is older than the tombs and that it does not open for anyone who still hopes.",
    ],
  },
  muriah: {
    at: "muriah",
    from: "muriah",
    walk: "ride the long white causeway into muriah",
    arrive: [
      "towers of white stone and glass rise above the plain and golden domes catch the light over banners of blue, red and gold",
      "a tall knight rides past on a pale clawed mount and his guards stand along the balustrade without a sound",
      "the whole city shines on the white silver plain and small craft drift far above the spires",
    ],
    extraLines: [
      "the knight says the city was built by those who were sure it would never burn and that they were sure in the same bright voice as everyone who is about to be wrong.",
      "he tells me the torc is an honor to the one who wears it and a leash to the one who holds the other end and that both have forgotten which they are.",
    ],
  },
  finiah: {
    at: "finiah",
    from: "finiah",
    walk: "slip down the river at night in a raiding boat toward finiah",
    arrive: [
      "the whole city of pale towers is on fire and its flames lie doubled in the black river",
      "giants in obsidian armour pour over the wall and ladders reach up through the smoke",
      "embers rain across the water while a dark winged shape circles above the burning towers",
    ],
    extraLines: [
      "the lowlife says we hit them one day before the truce when no one believes in blood metal and that iron wrapped in wool is the quietest weapon ever made.",
      "he tells me the barium is gone with the mine and the torcs will run out and that nobody in the boat is sure whether to cheer.",
    ],
  },
  manycolored: {
    at: "the many colored land",
    from: "the many colored land",
    walk: "walk down through the high meadows into the many colored land",
    arrive: [
      "wildflowers cover the slope in crimson, gold and violet and a herd of mammoths crosses the river below the snow peaks",
      "a red and gold balloon drifts high above the valley and a waterfall shines on the far cliff",
      "deer step down to the river in single file and the morning light turns every petal into a small lamp",
    ],
    extraLines: [
      "the scout says it was the exotics who named it for every color it holds and that whoever sees it first forgets for a while that anything in it could be wrong.",
      "he tells me the herds were here before any of us and will be here after the last gate has closed and that the land has never asked to be anyone's home.",
    ],
  },
  rhone: {
    at: "the rhone rapids",
    from: "the rhone",
    walk: "strap myself into the bubble boat and push out onto the rhone",
    arrive: [
      "the boat leaps down a tilted river through white foam between tall limestone cliffs",
      "spray hangs in shafts of light and a waterfall pours into the gorge ahead",
      "the clear panels shake around me and the rocks of the river bed whip the water to white",
    ],
    extraLines: [
      "the passenger says the river drops one meter in every five and that the tanu built the road along it because nobody who rides it ever wants to come back up.",
      "she tells me the rocks sing under the boat and that the gorge is the first thing in this land that has ever frightened her.",
    ],
  },
};
