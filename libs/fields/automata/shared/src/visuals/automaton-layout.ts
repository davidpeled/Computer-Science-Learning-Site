/**
 * Pure geometry for the automaton renderer: states as circles (a double ring for an accepting state, a short
 * arrow into the start state) and transitions as arrows with their symbols on them. Single source of truth,
 * like the graph and class map layouts:
 *
 *  - the site's AutomatonView imports it, and
 *  - the visualizer kit build transpiles it and inlines it into every generated page
 *    (scripts/build-visualizer-kit.mjs), so both draw the same machine.
 *
 * Keep it dependency-free: no imports, and only `export function` / `export interface` /
 * `export const` declarations (the build strips the `export` keywords). Every top-level name
 * is prefixed (AUTOMATON_, automaton) because the kit inlines all geometry files into one scope.
 *
 * The author places each state (x and y in percent of the stage), as for a graph. A transition is a straight
 * arrow unless it has a `bend`, or its reverse is also drawn (then both bow apart). A transition from a state
 * to itself is a loop on the side the author picks.
 */

export interface AutomatonLayoutStateInput {
  id: string;
  /** Percent of the stage width and height. */
  x: number;
  y: number;
  /** A start state gets a short arrow in from its left. */
  start?: boolean;
  /** Which side of the state its badge sits on. Below by default, or above when a loop hangs below. */
  badge?: "above" | "below" | "left" | "right";
}

export interface AutomatonLayoutTransitionInput {
  from: string;
  to: string;
  /** The symbols, as drawn on the arrow ("a", "0, 1", "ε"). */
  label: string;
  /**
   * How far the middle of the arrow bows away from the straight line, in percent of the stage height. Positive
   * bows to the left of the direction of travel (up, for an arrow going right). Leave it out for a straight
   * arrow, or for a pair of arrows between the same two states, which bow apart on their own.
   */
  bend?: number;
  /** For a loop (from === to): the side of the state it sits on. Above by default. */
  loop?: "above" | "below" | "left" | "right";
}

export interface AutomatonLayoutState {
  id: string;
  /** Center, in stage units. */
  cx: number;
  cy: number;
  /** Where the middle of the state's badge sits (see `badge` on the input). Wide badges grow sideways from here. */
  bx: number;
  by: number;
  /** "start": the badge grows to the right of (bx, by); "end": to the left; "middle": both ways. */
  anchor: "start" | "middle" | "end";
}

export interface AutomatonLayoutEdge {
  /** "from>to", also the key of its mark in a step. */
  id: string;
  from: string;
  to: string;
  /** The line, as an SVG path, from the edge of one state to the base of the arrowhead. */
  path: string;
  /** The arrowhead, as SVG polygon points. Its tip touches the target state. */
  head: string;
  /** Center of the label pill, and its width. */
  lx: number;
  ly: number;
  lw: number;
}

export interface AutomatonLayout {
  width: number;
  height: number;
  /** Radius of a state; an accepting state has a second ring at `r - AUTOMATON_RING_GAP`. */
  r: number;
  states: AutomatonLayoutState[];
  edges: AutomatonLayoutEdge[];
  /** The short arrow into each start state (a picture of two machines has two). */
  starts: { id: string; path: string; head: string }[];
}

/** Limits that keep a machine readable. They are enforced by the kit's validator. */
export const AUTOMATON_MAX_STATES = 12;
export const AUTOMATON_MAX_TRANSITIONS = 22;
export const AUTOMATON_STATE_LABEL_MAX = 4;
export const AUTOMATON_SYMBOL_LABEL_MAX = 7;
export const AUTOMATON_BADGE_MAX = 10;
export const AUTOMATON_MAX_BEND = 45;
/** Where a state may sit, in percent of the stage, so it (and the start arrow, and a loop) stays inside. */
export const AUTOMATON_X_MIN = 9;
export const AUTOMATON_X_MAX = 94;
export const AUTOMATON_Y_MIN = 14;
export const AUTOMATON_Y_MAX = 86;
/** Limits of the tape under the machine. */
export const AUTOMATON_TAPE_MAX = 16;
export const AUTOMATON_CELL_MAX = 3;
export const AUTOMATON_GROUP_LABEL_MAX = 8;
/** Limits of the stack beside a pushdown automaton (its cells are as short as tape cells). */
export const AUTOMATON_STACK_MAX = 8;
/** Limits of the CYK chart: the length of the word it parses, and the text in one cell (a set of variables, "S, T"). */
export const AUTOMATON_CHART_MAX = 8;
export const AUTOMATON_CHART_CELL_MAX = 7;

export interface AutomatonChartSpot {
  /** 1-based CSS grid line where the cell starts, and how many columns it spans. */
  column: number;
  span: number;
  /** 1-based CSS grid row: the whole word's cell on top, the word itself in row n + 1. */
  row: number;
}

/**
 * Where a CYK chart cell sits in a grid of 2n half-columns: the cell for the `len` symbols from `start` is
 * centred over them, so the chart is a pyramid with the word under it. `len` 0 is the word's own row.
 */
export function automatonChartSpot(n: number, len: number, start: number): AutomatonChartSpot {
  const size = Math.max(len, 1);
  return { column: 2 * start + size, span: 2, row: len === 0 ? n + 1 : n - len + 1 };
}

export const AUTOMATON_W = 480;
export const AUTOMATON_H = 270;
export const AUTOMATON_R = 18;
export const AUTOMATON_RING_GAP = 4;
const AUTOMATON_HEAD_LEN = 9;
const AUTOMATON_HEAD_HALF = 4.5;
const AUTOMATON_LABEL_CHAR = 7;
const AUTOMATON_LABEL_PAD = 10;
/** Two arrows between the same pair of states bow apart by this much (percent of the stage height). */
const AUTOMATON_PAIR_BEND = 6;

/** The id of a transition, which is also the key of its mark in a step: "a>b" for an arrow from a to b. */
export function automatonEdgeId(from: string, to: string): string {
  return from + ">" + to;
}

function automatonRound(n: number): number {
  return Math.round(n * 10) / 10;
}

function automatonPoint(x: number, y: number): string {
  return automatonRound(x) + "," + automatonRound(y);
}

/** An arrowhead with its tip at (tx, ty), pointing along (dx, dy) (a unit vector). Returns the polygon and the base. */
function automatonHead(tx: number, ty: number, dx: number, dy: number): { head: string; bx: number; by: number } {
  const bx = tx - dx * AUTOMATON_HEAD_LEN;
  const by = ty - dy * AUTOMATON_HEAD_LEN;
  const px = -dy * AUTOMATON_HEAD_HALF;
  const py = dx * AUTOMATON_HEAD_HALF;
  return {
    head: [automatonPoint(tx, ty), automatonPoint(bx + px, by + py), automatonPoint(bx - px, by - py)].join(" "),
    bx: bx,
    by: by,
  };
}

/** The width of a label pill for `text`. */
export function automatonLabelWidth(text: string): number {
  return automatonRound(AUTOMATON_LABEL_PAD + text.length * AUTOMATON_LABEL_CHAR);
}

const AUTOMATON_LOOP_ANGLE: Record<string, number> = { above: -90, below: 90, left: 180, right: 0 };

export function automatonLayout(states: AutomatonLayoutStateInput[], transitions: AutomatonLayoutTransitionInput[]): AutomatonLayout {
  const W = AUTOMATON_W;
  const H = AUTOMATON_H;
  const r = AUTOMATON_R;
  const spots: Record<string, AutomatonLayoutState> = {};
  const below: Record<string, boolean> = {};
  transitions.forEach(function (t) {
    if (t.from === t.to && t.loop === "below") below[t.from] = true;
  });
  const placed = states.map(function (state) {
    const cx = automatonRound((state.x / 100) * W);
    const cy = automatonRound((state.y / 100) * H);
    const side = state.badge || (below[state.id] ? "above" : "below");
    const spot: AutomatonLayoutState = {
      id: state.id,
      cx: cx,
      cy: cy,
      bx: side === "left" ? cx - r - 6 : side === "right" ? cx + r + 6 : cx,
      by: side === "above" ? cy - r - 14 : side === "below" ? cy + r + 13 : cy,
      anchor: side === "left" ? "end" : side === "right" ? "start" : "middle",
    };
    spots[state.id] = spot;
    return spot;
  });
  const pairs: Record<string, boolean> = {};
  transitions.forEach(function (t) {
    pairs[automatonEdgeId(t.from, t.to)] = true;
  });

  const edges = transitions.map(function (t): AutomatonLayoutEdge {
    const a = spots[t.from]!;
    const b = spots[t.to]!;
    const id = automatonEdgeId(t.from, t.to);
    const lw = automatonLabelWidth(t.label);

    if (t.from === t.to) {
      // A loop: a cubic curve leaving and entering the circle 35 degrees either side of the chosen direction.
      const center = ((AUTOMATON_LOOP_ANGLE[t.loop || "above"] ?? -90) * Math.PI) / 180;
      const spread = (35 * Math.PI) / 180;
      const reach = r + 30;
      const a0 = center - spread;
      const a1 = center + spread;
      const p0x = a.cx + Math.cos(a0) * r;
      const p0y = a.cy + Math.sin(a0) * r;
      const c1x = a.cx + Math.cos(a0) * reach;
      const c1y = a.cy + Math.sin(a0) * reach;
      const c2x = a.cx + Math.cos(a1) * reach;
      const c2y = a.cy + Math.sin(a1) * reach;
      const tipX = a.cx + Math.cos(a1) * r;
      const tipY = a.cy + Math.sin(a1) * r;
      const len = Math.hypot(tipX - c2x, tipY - c2y);
      const arrow = automatonHead(tipX, tipY, (tipX - c2x) / len, (tipY - c2y) / len);
      // The top of the loop is the curve's midpoint; the label sits just beyond it.
      const mx = (p0x + 3 * c1x + 3 * c2x + tipX) / 8;
      const my = (p0y + 3 * c1y + 3 * c2y + tipY) / 8;
      const side = t.loop === "left" || t.loop === "right" ? lw / 2 + 2 : 11;
      return {
        id: id,
        from: t.from,
        to: t.to,
        path: "M" + automatonPoint(p0x, p0y) + " C" + automatonPoint(c1x, c1y) + " " + automatonPoint(c2x, c2y) + " " + automatonPoint(arrow.bx, arrow.by),
        head: arrow.head,
        lx: automatonRound(mx + Math.cos(center) * side),
        ly: automatonRound(my + Math.sin(center) * side),
        lw: lw,
      };
    }

    const dx = b.cx - a.cx;
    const dy = b.cy - a.cy;
    const dist = Math.hypot(dx, dy) || 1;
    const ux = dx / dist;
    const uy = dy / dist;
    // Left of the direction of travel, on a screen whose y grows downwards.
    const nx = uy;
    const ny = -ux;
    const bend = t.bend !== undefined ? t.bend : pairs[automatonEdgeId(t.to, t.from)] ? AUTOMATON_PAIR_BEND : 0;
    const peak = (bend / 100) * H;
    // A quadratic curve peaks halfway to its control point.
    const cx = (a.cx + b.cx) / 2 + nx * peak * 2;
    const cy = (a.cy + b.cy) / 2 + ny * peak * 2;
    const toStart = Math.hypot(cx - a.cx, cy - a.cy) || 1;
    const p0x = a.cx + ((cx - a.cx) / toStart) * r;
    const p0y = a.cy + ((cy - a.cy) / toStart) * r;
    const toEnd = Math.hypot(cx - b.cx, cy - b.cy) || 1;
    const tipX = b.cx + ((cx - b.cx) / toEnd) * r;
    const tipY = b.cy + ((cy - b.cy) / toEnd) * r;
    const len = Math.hypot(tipX - cx, tipY - cy) || 1;
    const arrow = automatonHead(tipX, tipY, (tipX - cx) / len, (tipY - cy) / len);
    return {
      id: id,
      from: t.from,
      to: t.to,
      path: "M" + automatonPoint(p0x, p0y) + " Q" + automatonPoint(cx, cy) + " " + automatonPoint(arrow.bx, arrow.by),
      head: arrow.head,
      lx: automatonRound(0.25 * p0x + 0.5 * cx + 0.25 * tipX),
      ly: automatonRound(0.25 * p0y + 0.5 * cy + 0.25 * tipY),
      lw: lw,
    };
  });

  const starts = states
    .filter(function (state) {
      return state.start;
    })
    .map(function (state) {
      const s = spots[state.id]!;
      const arrow = automatonHead(s.cx - r, s.cy, 1, 0);
      return { id: state.id, path: "M" + automatonPoint(s.cx - r - 26, s.cy) + " L" + automatonPoint(arrow.bx, arrow.by), head: arrow.head };
    });

  return { width: W, height: H, r: r, states: placed, edges: edges, starts: starts };
}
