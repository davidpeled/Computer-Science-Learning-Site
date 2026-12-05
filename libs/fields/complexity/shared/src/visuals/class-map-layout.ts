/**
 * Pure geometry for the class map: the complexity classes as nested regions, with problems placed in them
 * as chips and reductions drawn as arrows between chips. Single source of truth, like the graph and growth layouts:
 *
 *  - the site's ClassMapView imports it, and
 *  - the visualizer kit build transpiles it and inlines it into every generated page
 *    (scripts/build-visualizer-kit.mjs), so both draw the same map.
 *
 * Keep it dependency-free: no imports, and only `export function` / `export interface` /
 * `export const` declarations (the build strips the `export` keywords). Every top-level name
 * is prefixed (CLASS_MAP_, classMap) because the kit inlines all geometry files into one scope.
 *
 * The map is fixed: it is the usual picture of the classes, drawn the way most researchers expect the open
 * questions to go (P ≠ NP, NP ≠ co-NP, and so on). From the outside in: EXPSPACE ⊇ EXPTIME ⊇ PSPACE ⊇ NP ∪ co-NP,
 * NP ∩ co-NP ⊇ P ⊇ NL ⊇ L. NP-complete is the strip of NP farthest from P. NP-hard is a band at NP's height that
 * starts at the NP-complete strip and runs out through every bigger class, past EXPSPACE, into the undecidable.
 *
 * A problem is placed in a **region** (not at a point): the layout gives each region a few fixed slots and
 * fills them in the order the problems are listed, so a problem never moves when another one appears.
 */

/** The classes drawn on the map, outermost first. Their ids are also the keys of their marks. */
export const CLASS_MAP_CLASSES = ["expspace", "exptime", "pspace", "np", "conp", "nphard", "npc", "p", "nl", "l"];

/**
 * Where a problem can sit. Each region is the part of the map a problem of that kind belongs to:
 * "np" is in NP but neither NP-complete nor in co-NP, "npconp" is in NP and co-NP but (as far as anyone knows) not in P,
 * "pspace" is PSPACE-complete territory (in PSPACE, NP-hard, not in NP), and so on out to "undecidable".
 */
export const CLASS_MAP_REGIONS = ["l", "nl", "p", "npconp", "np", "npc", "conp", "pspace", "exptime", "expspace", "undecidable"];

/** Limits that keep a map readable. They are enforced by the kit's validator. */
export const CLASS_MAP_LABEL_MAX = 8;
export const CLASS_MAP_MAX_ARROWS = 6;

export const CLASS_MAP_W = 720;
export const CLASS_MAP_H = 400;
const CLASS_MAP_CHIP_H = 20;

export interface ClassMapBox {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** Where the class name is written, and which way it runs from there. */
  labelX: number;
  labelY: number;
  anchor: "start" | "end";
  /** NP-hard and NP-complete are drawn dashed: they cut across the other classes instead of nesting in them. */
  dashed: boolean;
}

export interface ClassMapProblemInput {
  id: string;
  label: string;
  region: string;
}

export interface ClassMapChip {
  id: string;
  label: string;
  region: string;
  /** Center of the chip. */
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ClassMapArrowPath {
  /** From the edge of one chip to the edge of the other. */
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** The arrowhead, as SVG polygon points. */
  head: string;
}

export interface ClassMapLayout {
  width: number;
  height: number;
  boxes: ClassMapBox[];
  chips: ClassMapChip[];
  /** Where "Undecidable" is written: the strip left of EXPSPACE, under the NP-hard band. */
  beyond: { x: number; y: number };
}

/** The regions of the map, in view-box units (720 × 400). */
export function classMapBoxes(): ClassMapBox[] {
  const box = function (id: string, label: string, x: number, y: number, x2: number, y2: number, dashed: boolean, anchor?: "end"): ClassMapBox {
    return {
      id: id,
      label: label,
      x: x,
      y: y,
      w: x2 - x,
      h: y2 - y,
      labelX: anchor === "end" ? x2 - 8 : x + 6,
      labelY: y + 15,
      anchor: anchor || "start",
      dashed: dashed,
    };
  };
  const np = box("np", "NP", 266, 84, 574, 364, false);
  np.labelX = 356; // after the NP-complete strip, which has its own label
  return [
    box("expspace", "EXPSPACE", 80, 6, 712, 394, false),
    box("exptime", "EXPTIME", 142, 32, 696, 384, false),
    box("pspace", "PSPACE", 204, 58, 680, 374, false),
    np,
    box("conp", "co-NP", 410, 84, 664, 364, false, "end"),
    box("nphard", "NP-hard", 4, 84, 346, 364, true),
    box("npc", "NP-complete", 266, 84, 346, 364, true),
    box("p", "P", 420, 126, 564, 356, false),
    box("nl", "NL", 436, 196, 548, 348, false),
    box("l", "L", 452, 266, 532, 340, false),
  ];
}

/** The fixed spots each region offers, in the order they are filled. */
export function classMapSlots(region: string): { x: number; y: number }[] {
  const column = function (x: number): { x: number; y: number }[] {
    return [130, 170, 210, 250, 290, 330].map(function (y) {
      return { x: x, y: y };
    });
  };
  if (region === "undecidable") return column(40);
  if (region === "expspace") return column(111);
  if (region === "exptime") return column(173);
  if (region === "pspace") return column(235);
  if (region === "npc") return column(306);
  if (region === "np") return column(378);
  if (region === "conp") return column(619);
  if (region === "npconp") return [{ x: 466, y: 108 }, { x: 528, y: 108 }];
  if (region === "p") return [{ x: 474, y: 146 }, { x: 530, y: 146 }, { x: 474, y: 174 }, { x: 530, y: 174 }];
  if (region === "nl") return [{ x: 494, y: 222 }, { x: 494, y: 248 }];
  if (region === "l") return [{ x: 492, y: 296 }, { x: 492, y: 320 }];
  return [];
}

/** A chip is as wide as its label. */
export function classMapChipWidth(label: string): number {
  return Math.round(14 + label.length * 6.4);
}

/** Places every problem in the next free slot of its region. Throws when a region is full or unknown. */
export function classMapLayout(problems: ClassMapProblemInput[]): ClassMapLayout {
  const used: Record<string, number> = {};
  const chips = problems.map(function (problem) {
    const slots = classMapSlots(problem.region);
    if (!slots.length) throw new Error('Unknown region "' + problem.region + '" for problem "' + problem.id + '".');
    const index = used[problem.region] || 0;
    if (index >= slots.length) throw new Error('Region "' + problem.region + '" has room for ' + slots.length + " problems at most.");
    used[problem.region] = index + 1;
    const spot = slots[index]!;
    return { id: problem.id, label: problem.label, region: problem.region, x: spot.x, y: spot.y, w: classMapChipWidth(problem.label), h: CLASS_MAP_CHIP_H };
  });
  return { width: CLASS_MAP_W, height: CLASS_MAP_H, boxes: classMapBoxes(), chips: chips, beyond: { x: 10, y: 384 } };
}

/** How many problems a region holds. */
export function classMapCapacity(region: string): number {
  return classMapSlots(region).length;
}

/** An arrow from one chip to another (a reduction: "if you can solve the target, you can solve the source"). */
export function classMapArrow(from: ClassMapChip, to: ClassMapChip): ClassMapArrowPath {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.sqrt(dx * dx + dy * dy) || 1;
  const ux = dx / length;
  const uy = dy / length;
  // How far along the line the edge of a chip is, from its center.
  const edge = function (chip: ClassMapChip): number {
    const tx = ux === 0 ? Infinity : chip.w / 2 / Math.abs(ux);
    const ty = uy === 0 ? Infinity : chip.h / 2 / Math.abs(uy);
    return Math.min(tx, ty) + 3;
  };
  const start = edge(from);
  const end = edge(to);
  const x1 = from.x + ux * start;
  const y1 = from.y + uy * start;
  const tipX = to.x - ux * end;
  const tipY = to.y - uy * end;
  const size = 7;
  const baseX = tipX - ux * size;
  const baseY = tipY - uy * size;
  const round = function (v: number): number {
    return Math.round(v * 10) / 10;
  };
  const head = [
    [tipX, tipY],
    [baseX - uy * size * 0.55, baseY + ux * size * 0.55],
    [baseX + uy * size * 0.55, baseY - ux * size * 0.55],
  ]
    .map(function (p) {
      return round(p[0]!) + "," + round(p[1]!);
    })
    .join(" ");
  return { x1: round(x1), y1: round(y1), x2: round(baseX), y2: round(baseY), head: head };
}
