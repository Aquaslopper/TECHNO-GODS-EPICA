import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SimulacronState } from "./useSimulacron";
import { WORLD, LORE } from "./world";
import { ITEMS, ITEM_BY_SOURCE, SETS } from "./items";
import { CHAPTERS, chapterDone } from "./chapters";
import type { PlateId } from "../art";
import { PLATE_BY_ID } from "../art";

// ═══════════════════════════════════════════════════════════════════════════
//  JOURNEY — what the explorer has found. Saved in the browser so a return
//  visit remembers every plate, fragment, item and chapter.
//
//  Plates     one per place, plus the dream plate (only reached by sleeping).
//  Fragments  arriving reveals the first fragment of a place; every relic
//             examined, voice heard and secret found reveals the next.
//  Items      derived from what was examined: each relic gives up one thing.
//  Secrets    a hidden mark in each place appears when you are still there.
// ═══════════════════════════════════════════════════════════════════════════

export interface Journey {
  visited: string[];
  relics: string[];
  heard: string[];
  dreams: number;
  revealed: string[];
  chapters: string[];
}

export interface Toast {
  id: number;
  title: string;
  sub: string;
  plate?: PlateId;
  target: "plates" | "codex" | "satchel" | "journal" | "none";
}

const KEY = "techno-gods-epica.journey.v2";
const OLD_KEY = "techno-gods-epica.journey.v1";
const EMPTY: Journey = { visited: [], relics: [], heard: [], dreams: 0, revealed: [], chapters: [] };

export function itemsOf(j: Journey): Set<string> {
  const out = new Set<string>();
  for (const i of ITEMS) {
    const got = i.source.startsWith("npc:")
      ? j.heard.includes(i.source.slice(4))
      : j.relics.includes(i.source);
    if (got) out.add(i.id);
  }
  return out;
}

export function platesOf(j: Journey): Set<PlateId> {
  const out = new Set<PlateId>();
  for (const id of j.visited) if (PLATE_BY_ID[id as PlateId]) out.add(id as PlateId);
  if (j.dreams > 0) out.add("dream");
  return out;
}

export function loreOf(j: Journey): Set<string> {
  const out = new Set<string>();
  for (const loc of WORLD) {
    if (!j.visited.includes(loc.id)) continue;
    const acts =
      loc.relics.filter((r) => j.relics.includes(r.id)).length + (j.heard.includes(loc.id) ? 1 : 0);
    loc.loreIds.slice(0, 1 + acts).forEach((id) => out.add(id));
  }
  for (const ch of CHAPTERS) if (j.chapters.includes(ch.id)) ch.lore?.forEach((id) => out.add(id));
  return out;
}

export function chaptersOf(j: Journey): string[] {
  const v = { j, items: itemsOf(j) };
  return CHAPTERS.filter((c) => chapterDone(c, v)).map((c) => c.id);
}

function load(): Journey {
  try {
    const raw = localStorage.getItem(KEY) ?? localStorage.getItem(OLD_KEY);
    if (!raw) return EMPTY;
    const j = JSON.parse(raw) as Partial<Journey>;
    const base: Journey = {
      visited: Array.isArray(j.visited) ? j.visited : [],
      relics: Array.isArray(j.relics) ? j.relics : [],
      heard: Array.isArray(j.heard) ? j.heard : [],
      dreams: typeof j.dreams === "number" ? j.dreams : 0,
      revealed: Array.isArray(j.revealed) ? j.revealed : [],
      chapters: [],
    };
    // chapters already finished are not announced again
    return { ...base, chapters: chaptersOf(base) };
  } catch {
    return EMPTY;
  }
}

export function useJourney(s: SimulacronState) {
  const [journey, setJourney] = useState<Journey>(load);
  const [toast, setToast] = useState<Toast | null>(null);
  const jRef = useRef(journey);
  const toastId = useRef(0);

  const commit = useCallback((next: Journey) => {
    jRef.current = next;
    setJourney(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage may be unavailable; the journey then lasts for the session */
    }
  }, []);

  const say = useCallback((t: Omit<Toast, "id">) => {
    toastId.current += 1;
    setToast({ id: toastId.current, ...t });
  }, []);

  // ── every new passage: walking, examining, listening, reaching, dreaming ──
  useEffect(() => {
    if (s.passageKey === 0) return;
    const prev = jRef.current;
    const next: Journey = {
      visited: [...prev.visited],
      relics: [...prev.relics],
      heard: [...prev.heard],
      dreams: prev.dreams,
      revealed: [...prev.revealed],
      chapters: [...prev.chapters],
    };

    if (s.heuristic === "dream") {
      next.dreams += 1;
    } else {
      const loc = WORLD.find((l) => l.id === s.currentId);
      if (loc) {
        if (!next.visited.includes(loc.id)) next.visited.push(loc.id);
        if ((s.heuristic === "do" || s.heuristic === "want") && s.lastRelic) {
          const relic = loc.relics.find((r) => r.label === s.lastRelic);
          if (relic && !next.relics.includes(relic.id)) next.relics.push(relic.id);
        }
        if (s.heuristic === "hear" && !next.heard.includes(loc.id)) next.heard.push(loc.id);
      }
    }

    const doneNow = chaptersOf(next);
    const newChapters = CHAPTERS.filter((c) => doneNow.includes(c.id) && !prev.chapters.includes(c.id));
    next.chapters = doneNow;
    commit(next);

    const plates0 = platesOf(prev);
    const items0 = itemsOf(prev);
    const lore0 = loreOf(prev);
    const newPlate = [...platesOf(next)].find((p) => !plates0.has(p));
    const newItems = [...itemsOf(next)].filter((i) => !items0.has(i));
    const newLore = [...loreOf(next)].filter((i) => !lore0.has(i));
    const doneSet = SETS.find((st) => {
      const mine = ITEMS.filter((i) => i.set === st.id);
      return mine.every((i) => itemsOf(next).has(i.id)) && !mine.every((i) => items0.has(i.id));
    });

    const extras: string[] = [];
    if (newItems.length) extras.push(`${newItems.length} found`);
    if (newLore.length) extras.push(`${newLore.length} fragment${newLore.length > 1 ? "s" : ""}`);
    const item = newItems.length ? ITEMS.find((i) => i.id === newItems[0]) : undefined;

    if (newChapters.length) {
      const c = newChapters[0];
      say({
        title: `Chapter ${c.numeral} · ${c.title}`,
        sub: ["written in the journal", newLore.length ? `${newLore.length} fragment${newLore.length > 1 ? "s" : ""}` : ""].filter(Boolean).join(" · "),
        target: "journal",
      });
    } else if (doneSet) {
      say({ title: `Set complete · ${doneSet.title}`, sub: "the satchel hums quietly", target: "satchel" });
    } else if (newPlate) {
      const p = PLATE_BY_ID[newPlate];
      say({
        title: `Plate ${p.numeral} · ${p.title}`,
        sub: s.phase === "dream" ? "the simulacron dreamed this one" : ["added to the gallery", ...extras].join(" · "),
        plate: newPlate,
        target: "plates",
      });
    } else if (item) {
      say({
        title: `Found · ${item.name}`,
        sub: ["added to the satchel", newLore.length ? `${newLore.length} fragment${newLore.length > 1 ? "s" : ""}` : ""]
          .filter(Boolean)
          .join(" · "),
        target: "satchel",
      });
    } else if (newLore.length) {
      say({
        title: `${newLore.length} new fragment${newLore.length > 1 ? "s" : ""}`,
        sub: LORE.find((l) => l.id === newLore[0])?.title ?? "written into the codex",
        target: "codex",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.passageKey]);

  // ── being still: a hidden mark appears at the edge of the plate ──
  useEffect(() => {
    if (s.stillKey === 0) return;
    const loc = WORLD.find((l) => l.id === s.currentId);
    const hidden = loc?.relics.find((r) => r.secret);
    const prev = jRef.current;
    if (!loc || !hidden || prev.revealed.includes(loc.id)) return;
    commit({ ...prev, revealed: [...prev.revealed, loc.id] });
    say({
      title: "Something stirs at the edge of the plate",
      sub: "a hidden mark has appeared · look closely",
      target: "none",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.stillKey]);

  const dismissToast = useCallback(() => setToast(null), []);

  const reset = useCallback(() => {
    jRef.current = EMPTY;
    setJourney(EMPTY);
    try {
      localStorage.removeItem(KEY);
      localStorage.removeItem(OLD_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const plates = useMemo(() => platesOf(journey), [journey]);
  const lore = useMemo(() => loreOf(journey), [journey]);
  const items = useMemo(() => itemsOf(journey), [journey]);

  return { journey, plates, lore, items, toast, dismissToast, reset, itemOf: (src: string) => ITEM_BY_SOURCE[src] };
}
