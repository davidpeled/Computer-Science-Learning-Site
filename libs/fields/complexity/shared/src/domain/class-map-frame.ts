import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { CLASS_MAP_CLASSES, CLASS_MAP_LABEL_MAX, CLASS_MAP_MAX_ARROWS, classMapLayout } from "../visuals/class-map-layout";

/**
 * The second frame type of the Complexity field: the **class map**. The classes are drawn as nested regions
 * (L inside NL inside P inside NP, and so on out to EXPSPACE), problems sit in them as chips, and a reduction
 * is an arrow from one problem to another.
 *
 * Like a graph, the map has a shape that never changes during a lesson (`ClassMap`: which problems exist and
 * where they sit); a step only says which classes and problems are shown and marked, and which arrows are drawn.
 */
export type ClassId = "expspace" | "exptime" | "pspace" | "np" | "conp" | "nphard" | "npc" | "p" | "nl" | "l";

/** Where a problem sits. See CLASS_MAP_REGIONS in class-map-layout.ts. */
export type ClassRegion = "l" | "nl" | "p" | "npconp" | "np" | "npc" | "conp" | "pspace" | "exptime" | "expspace" | "undecidable";

export interface ClassProblem {
  id: string;
  /** Short name on the chip, such as "SAT" (at most 8 characters). */
  label: string;
  region: ClassRegion;
}

export interface ClassMap {
  problems: ClassProblem[];
}

/** A reduction from one problem to another: solving `to` would solve `from`. */
export interface ClassArrow {
  from: string;
  to: string;
  mark?: VizMark;
}

export interface ClassMapFrame {
  /** Marks for classes and problems, by id. */
  marks: Partial<Record<string, VizMark>>;
  /** Classes and problems not drawn in this step, by id. */
  hidden: string[];
  arrows: ClassArrow[];
}

export function classMapFrame(init: Partial<ClassMapFrame> = {}): ClassMapFrame {
  return { marks: {}, hidden: [], arrows: [], ...init };
}

/** Builds a map and checks it the way the kit's validator does: unique ids, short labels, room in every region. */
export function defineClassMap(problems: ClassProblem[]): ClassMap {
  const ids = new Set<string>(CLASS_MAP_CLASSES);
  for (const problem of problems) {
    if (ids.has(problem.id)) throw new Error(`Duplicate id "${problem.id}" (problem ids must differ from each other and from class ids).`);
    ids.add(problem.id);
    if (problem.label.length === 0 || problem.label.length > CLASS_MAP_LABEL_MAX) {
      throw new Error(`A problem label must be 1 to ${CLASS_MAP_LABEL_MAX} characters, got "${problem.label}".`);
    }
  }
  classMapLayout(problems); // throws when a region is full
  return { problems };
}

/** Checks that a frame names only known classes and problems. Lessons call it from their tests. */
export function checkClassMapFrame(map: ClassMap, frame: ClassMapFrame): void {
  const known = new Set<string>([...CLASS_MAP_CLASSES, ...map.problems.map((p) => p.id)]);
  const problems = new Set(map.problems.map((p) => p.id));
  for (const id of [...Object.keys(frame.marks), ...frame.hidden]) if (!known.has(id)) throw new Error(`Unknown class or problem "${id}".`);
  if (frame.arrows.length > CLASS_MAP_MAX_ARROWS) throw new Error(`A step has room for ${CLASS_MAP_MAX_ARROWS} arrows at most.`);
  for (const arrow of frame.arrows) {
    if (!problems.has(arrow.from) || !problems.has(arrow.to)) throw new Error(`Arrow ${arrow.from} → ${arrow.to} names an unknown problem.`);
  }
}

/** Plain names of the classes, for captions and screen readers. */
export const CLASS_NAMES: Record<ClassId, string> = {
  expspace: "EXPSPACE",
  exptime: "EXPTIME",
  pspace: "PSPACE",
  np: "NP",
  conp: "co-NP",
  nphard: "NP-hard",
  npc: "NP-complete",
  p: "P",
  nl: "NL",
  l: "L",
};

/** Where each region is, in words. */
export const REGION_NAMES: Record<ClassRegion, string> = {
  l: "in L",
  nl: "in NL",
  p: "in P",
  npconp: "in NP and co-NP",
  np: "in NP",
  npc: "NP-complete",
  conp: "in co-NP",
  pspace: "PSPACE-complete",
  exptime: "EXPTIME-complete",
  expspace: "EXPSPACE-complete",
  undecidable: "undecidable",
};

/** A sentence for screen readers: what the map shows in this step. */
export function describeClassMap(map: ClassMap, frame: ClassMapFrame): string {
  const hidden = new Set(frame.hidden);
  const classes = (CLASS_MAP_CLASSES as ClassId[]).filter((id) => !hidden.has(id)).map((id) => CLASS_NAMES[id]);
  const problems = map.problems.filter((p) => !hidden.has(p.id)).map((p) => `${p.label} (${REGION_NAMES[p.region]})`);
  const label = (id: string) => map.problems.find((p) => p.id === id)?.label ?? id;
  const arrows = frame.arrows.map((a) => `${label(a.from)} reduces to ${label(a.to)}`);
  return [
    classes.length ? `A map of complexity classes: ${classes.join(", ")}.` : "An empty map of complexity classes.",
    problems.length ? `Problems: ${problems.join(", ")}.` : "",
    arrows.length ? `Arrows: ${arrows.join("; ")}.` : "",
  ]
    .filter(Boolean)
    .join(" ");
}

/** One step of a map story: what appears (or goes away), what is marked, which arrows are drawn. */
export interface ClassMapBeat {
  /** Classes and problems that appear in this step and stay. */
  show?: string[];
  /** Classes and problems that disappear in this step. */
  drop?: string[];
  marks?: ClassMapFrame["marks"];
  arrows?: ClassArrow[];
  caption: string;
  line?: number | number[];
}

/**
 * Records a map story. `start` lists what is visible before the first beat (classes and problems); everything else
 * is hidden until a beat shows it. Marks and arrows belong to one beat only, like every frame.
 */
export function recordClassMap(map: ClassMap, start: string[], beats: ClassMapBeat[]): Timeline<ClassMapFrame> {
  const rec = createRecorder<ClassMapFrame>();
  const everything = [...CLASS_MAP_CLASSES, ...map.problems.map((p) => p.id)];
  const visible = new Set(start);
  for (const beat of beats) {
    for (const id of beat.show ?? []) visible.add(id);
    for (const id of beat.drop ?? []) visible.delete(id);
    const frame = classMapFrame({ marks: beat.marks ?? {}, arrows: beat.arrows ?? [], hidden: everything.filter((id) => !visible.has(id)) });
    checkClassMapFrame(map, frame);
    rec.step(frame, beat.caption, beat.line);
  }
  return rec.done();
}

/** Every class on the map: pass it (with problem ids) as the `start` of a story that begins with the full map. */
export const ALL_CLASS_IDS: ClassId[] = ["expspace", "exptime", "pspace", "np", "conp", "nphard", "npc", "p", "nl", "l"];
