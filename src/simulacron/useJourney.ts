import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SimulacronState } from "./useSimulacron";
import { WORLD, LORE } from "./world";
import type { PlateId } from "../art";
import { PLATE_BY_ID } from "../art";

// ═══════════════════════════════════════════════════════════════════════════
//  JOURNEY — what the explorer has found. Saved in the browser so a return
//  visit remembers the plates, the fragments and the places already walked.
//
//  Plates   one per place, plus the dream plate (only reached by sleeping).
//  Fragments  codex entries. Arriving reveals the first fragment of a place;
//             every relic examined and every voice heard reveals the next.
// ═══════════════════════════════════════════════════════════════════════════

export interface Journey {
  visited: string[];
  relics: string[];
  heard: string[];
  dreams: number;
}

export interface Toast {
  id: number;
  title: string;
  sub: string;
  plate?: PlateId;
  target: "plates" | "codex";
}

const KEY = "techno-gods-epica.journey.v1";
const EMPTY: Journey = { visited: [], relics: [], heard: [], dreams: 0 };

function load(): Journey {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return EMPTY;
    const j = JSON.parse(raw) as Partial<Journey>;
    return {
      visited: Array.isArray(j.visited) ? j.visited : [],
      relics: Array.isArray(j.relics) ? j.relics : [],
      heard: Array.isArray(j.heard) ? j.heard : [],
      dreams: typeof j.dreams === "number" ? j.dreams : 0,
    };
  } catch {
    return EMPTY;
  }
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
      loc.relics.filter((r) => j.relics.includes(r.id)).length +
      (j.heard.includes(loc.id) ? 1 : 0);
    loc.loreIds.slice(0, 1 + acts).forEach((id) => out.add(id));
  }
  return out;
}

export function useJourney(s: SimulacronState) {
  const [journey, setJourney] = useState<Journey>(load);
  const [toast, setToast] = useState<Toast | null>(null);
  const jRef = useRef(journey);
  const toastId = useRef(0);

  useEffect(() => {
    if (s.passageKey === 0) return;
    const prev = jRef.current;
    const next: Journey = {
      visited: [...prev.visited],
      relics: [...prev.relics],
      heard: [...prev.heard],
      dreams: prev.dreams,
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

    jRef.current = next;
    setJourney(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage may be unavailable; the journey simply lasts for the session */
    }

    const before = platesOf(prev);
    const newPlate = [...platesOf(next)].find((p) => !before.has(p));
    const beforeLore = loreOf(prev);
    const newLore = [...loreOf(next)].filter((id) => !beforeLore.has(id));

    if (newPlate && s.phase !== "dream") {
      const p = PLATE_BY_ID[newPlate];
      toastId.current += 1;
      setToast({
        id: toastId.current,
        title: `Plate ${p.numeral} · ${p.title}`,
        sub:
          newLore.length > 0
            ? `added to the gallery · ${newLore.length} new fragment${newLore.length > 1 ? "s" : ""}`
            : "added to the gallery",
        plate: newPlate,
        target: "plates",
      });
    } else if (newPlate) {
      // a dream plate unlocks while the dream is still playing; announce on waking
      toastId.current += 1;
      setToast({
        id: toastId.current,
        title: `Plate ${PLATE_BY_ID[newPlate].numeral} · ${PLATE_BY_ID[newPlate].title}`,
        sub: "the simulacron dreamed this one",
        plate: newPlate,
        target: "plates",
      });
    } else if (newLore.length > 0) {
      toastId.current += 1;
      setToast({
        id: toastId.current,
        title: `${newLore.length} new fragment${newLore.length > 1 ? "s" : ""}`,
        sub: LORE.find((l) => l.id === newLore[0])?.title ?? "written into the codex",
        target: "codex",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.passageKey]);

  const dismissToast = useCallback(() => setToast(null), []);

  const reset = useCallback(() => {
    jRef.current = EMPTY;
    setJourney(EMPTY);
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const plates = useMemo(() => platesOf(journey), [journey]);
  const lore = useMemo(() => loreOf(journey), [journey]);

  return { journey, plates, lore, toast, dismissToast, reset };
}
