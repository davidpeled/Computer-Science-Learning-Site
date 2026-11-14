/**
 * Pure geometry for diagram edges and message pills. This file is the single source of truth:
 *
 *  - the site's ParticipantDiagram imports it, and
 *  - the visualizer kit build transpiles it and inlines it into every generated page
 *    (scripts/build-visualizer-kit.mjs), so both draw identical lines and pill positions.
 *
 * Keep it dependency-free: no imports, and only `export function` / `export interface`
 * declarations (the build strips the `export` keywords and checks nothing else remains).
 */

export interface Box {
  cx: number;
  cy: number;
  hw: number;
  hh: number;
}

export interface Segment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface EdgeEnds {
  from: string;
  to: string;
}

/** Where a line between two boxes leaves the first and enters the second. */
export function endpoints(edge: EdgeEnds, boxes: Record<string, Box>, reverse = false): Segment | undefined {
  const a = boxes[reverse ? edge.to : edge.from];
  const b = boxes[reverse ? edge.from : edge.to];
  if (!a || !b) return undefined;
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  // Two boxes on the same spot (before layout settles) have no direction to draw.
  if (dx === 0 && dy === 0) return undefined;
  const gap = 6;
  const len = Math.hypot(dx, dy);
  const exit = (box: Box, sign: number) => {
    const t = Math.min(dx === 0 ? Infinity : box.hw / Math.abs(dx), dy === 0 ? Infinity : box.hh / Math.abs(dy));
    return { x: box.cx + sign * (dx * t + (dx / len) * gap), y: box.cy + sign * (dy * t + (dy / len) * gap) };
  };
  const start = exit(a, 1);
  const end = exit(b, -1);
  return { x1: start.x, y1: start.y, x2: end.x, y2: end.y };
}

/**
 * Where a message pill comes to rest: just short of the target box, so it never covers the
 * target's label. On very short edges it settles at the middle. The pill's size is estimated
 * from its label (monospace, 11px: about 6.6px per character, plus padding).
 */
export function restPoint(path: Segment, label: string): { x: number; y: number } {
  const dx = path.x2 - path.x1;
  const dy = path.y2 - path.y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const width = label.length * 6.6 + 22;
  const height = 22;
  const back = Math.min((Math.abs(ux) * width) / 2 + (Math.abs(uy) * height) / 2 + 8, len / 2);
  return { x: path.x2 - ux * back, y: path.y2 - uy * back };
}
