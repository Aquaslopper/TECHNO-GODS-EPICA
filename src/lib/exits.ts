import type { WorldLocation } from "../simulacron/world";

/**
 * Paths as part of the painting.
 *
 * Every neighbouring place is an exit marker that sits on the edge of the
 * picture, in the compass direction the place lies from here. Markers are
 * spread around the frame so two paths in a similar direction never overlap.
 */

export type Edge = "top" | "right" | "bottom" | "left";

export interface ExitSpot {
  id: string;
  x: number;
  y: number;
  /** compass angle in radians, 0 = east, π/2 = south (screen coordinates) */
  angle: number;
  edge: Edge;
}

export function exitAngle(from: WorldLocation, to: WorldLocation): number {
  return Math.atan2(to.y - from.y, to.x - from.x);
}

export function placeExits(from: WorldLocation, neighbors: WorldLocation[], w: number, h: number): ExitSpot[] {
  if (!w || !h || neighbors.length === 0) return [];

  const compact = h < 400 || w < 560;
  const mx = compact ? 36 : 58;
  const top = compact ? 70 : 94;
  const bottom = compact ? 92 : 108;

  const L = mx;
  const R = Math.max(L + 80, w - mx);
  const T = top;
  const B = Math.max(T + 80, h - bottom);
  const W = R - L;
  const H = B - T;
  const P = 2 * (W + H);

  // angle → distance along the perimeter of the frame, clockwise from top-left
  const toS = (angle: number) => {
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    const tx = Math.abs(dx) < 1e-6 ? Infinity : W / 2 / Math.abs(dx);
    const ty = Math.abs(dy) < 1e-6 ? Infinity : H / 2 / Math.abs(dy);
    const t = Math.min(tx, ty);
    const px = dx * t;
    const py = dy * t;
    if (ty <= tx) return dy < 0 ? W / 2 + px : W + H + (W / 2 - px);
    return dx > 0 ? W + (py + H / 2) : 2 * W + H + (H / 2 - py);
  };

  const fromS = (raw: number): { x: number; y: number; edge: Edge } => {
    const s = ((raw % P) + P) % P;
    if (s < W) return { x: L + s, y: T, edge: "top" };
    if (s < W + H) return { x: R, y: T + (s - W), edge: "right" };
    if (s < 2 * W + H) return { x: R - (s - W - H), y: B, edge: "bottom" };
    return { x: L, y: B - (s - 2 * W - H), edge: "left" };
  };

  const items = neighbors.map((n) => {
    const angle = exitAngle(from, n);
    return { id: n.id, angle, s: toS(angle) };
  });

  // spread neighbours that would land on top of each other
  const gap = compact ? 70 : 104;
  items.sort((a, b) => a.s - b.s);
  if (items.length > 1) {
    for (let iter = 0; iter < 24; iter++) {
      for (let i = 0; i < items.length; i++) {
        const a = items[i];
        const b = items[(i + 1) % items.length];
        const bs = i === items.length - 1 ? b.s + P : b.s;
        const d = bs - a.s;
        if (d < gap) {
          const push = (gap - d) / 2;
          a.s -= push;
          b.s += push;
        }
      }
    }
  }

  return items.map((it) => ({ id: it.id, angle: it.angle, ...fromS(it.s) }));
}

/** The neighbour that best matches a pressed arrow key, or null. */
export function neighborInDirection(
  from: WorldLocation,
  neighbors: WorldLocation[],
  key: "ArrowRight" | "ArrowDown" | "ArrowLeft" | "ArrowUp"
): WorldLocation | null {
  const target = { ArrowRight: 0, ArrowDown: Math.PI / 2, ArrowLeft: Math.PI, ArrowUp: -Math.PI / 2 }[key];
  let best: WorldLocation | null = null;
  let bestDiff = Infinity;
  for (const n of neighbors) {
    let d = Math.abs(exitAngle(from, n) - target) % (2 * Math.PI);
    if (d > Math.PI) d = 2 * Math.PI - d;
    if (d < bestDiff) {
      bestDiff = d;
      best = n;
    }
  }
  return bestDiff < (Math.PI * 70) / 180 ? best : null;
}
