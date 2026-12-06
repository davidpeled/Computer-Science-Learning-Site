import { adjacentTo, createRecorder, defineGraph, edgeBetween, edgeKey, graphFrame, type GraphFrame, type Timeline } from "@cs/visualization";
import { PROBLEMS, lineOf, recordClassMap, defineClassMap, type ClassMapFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  take: lineOf(SOURCE, "queue.shift()"),
  paint: lineOf(SOURCE, "1 - color.get(node)"),
  clash: lineOf(SOURCE, "color.get(next) === color.get(node)"),
  yes: lineOf(SOURCE, "return true;"),
  no: lineOf(SOURCE, "return false;"),
} as const;

/** Six rooms joined by doors, a 2 × 3 grid: every loop has an even number of doors, so two colors are enough. */
export const GRID = defineGraph(
  [
    { id: "a", label: "A", x: 15, y: 25 },
    { id: "b", label: "B", x: 50, y: 25 },
    { id: "c", label: "C", x: 85, y: 25 },
    { id: "d", label: "D", x: 15, y: 75 },
    { id: "e", label: "E", x: 50, y: 75 },
    { id: "f", label: "F", x: 85, y: 75 },
  ],
  [
    { from: "a", to: "b" },
    { from: "b", to: "c" },
    { from: "a", to: "d" },
    { from: "b", to: "e" },
    { from: "c", to: "f" },
    { from: "d", to: "e" },
    { from: "e", to: "f" },
  ],
);

const NAMES = ["blue", "gold"] as const;

/** Runs the same breadth-first search as SOURCE on GRID. Returns the colors it gave and whether it said yes. */
export function twoColorable(start = "a"): { color: Map<string, number>; ok: boolean; order: string[] } {
  const color = new Map([[start, 0]]);
  const queue = [start];
  const order: string[] = [];
  while (queue.length > 0) {
    const node = queue.shift()!;
    order.push(node);
    for (const next of adjacentTo(GRID, node)) {
      if (!color.has(next)) {
        color.set(next, 1 - color.get(node)!);
        queue.push(next);
      } else if (color.get(next) === color.get(node)) return { color, ok: false, order };
    }
  }
  return { color, ok: true, order };
}

/**
 * One step per node taken from the queue: its neighbors get the other color.
 * Marks: "focus" = the node being handled, "accent" = colored and waiting in the queue, "settled" = handled.
 * Badges: the color each node got.
 */
export function recordRun(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const frame = graphFrame();
  const color = new Map([["a", 0]]);
  const queue = ["a"];
  const badge = () => Object.fromEntries([...color].map(([id, c]) => [id, NAMES[c]!]));

  frame.marks = { a: "accent" };
  frame.badges = badge();
  rec.step(frame, "Six rooms and the doors between them. Can each room be painted blue or gold so that no door joins two rooms of one color? Start by painting A blue.", 3);

  while (queue.length > 0) {
    const node = queue.shift()!;
    const fresh: string[] = [];
    frame.edgeMarks = {};
    for (const next of adjacentTo(GRID, node)) {
      const edge = edgeBetween(GRID, node, next)!;
      if (!color.has(next)) {
        color.set(next, 1 - color.get(node)!);
        queue.push(next);
        fresh.push(next);
        frame.edgeMarks[edgeKey(edge.from, edge.to)] = "focus";
      } else if (color.get(next) === color.get(node)) {
        frame.marks = { ...frame.marks, [node]: "change", [next]: "change" };
        frame.edgeMarks = { [edgeKey(edge.from, edge.to)]: "change" };
        frame.badges = badge();
        rec.step(frame, `The door ${node.toUpperCase()}–${next.toUpperCase()} joins two ${NAMES[color.get(node)!]} rooms. No 2-coloring exists, and the answer is no.`, LINES.no);
        return rec.done();
      }
    }
    frame.marks = { ...frame.marks, [node]: "focus", ...Object.fromEntries(fresh.map((id) => [id, "accent" as const])) };
    frame.badges = badge();
    rec.step(
      frame,
      fresh.length
        ? `Take ${node.toUpperCase()} (${NAMES[color.get(node)!]}) and give its unpainted neighbors ${fresh.map((id) => id.toUpperCase()).join(" and ")} the other color.`
        : `Take ${node.toUpperCase()}: every neighbor is already painted, and none clashes.`,
      fresh.length ? [LINES.take, LINES.paint] : LINES.take,
    );
    frame.marks = { ...frame.marks, [node]: "settled" };
    frame.visited = [...frame.visited, node];
  }
  frame.edgeMarks = {};
  rec.step(frame, "Every room is painted and no door clashes. Each room and each door was looked at a constant number of times: O(V + E) steps.", LINES.yes);
  return rec.done();
}

const { reach, ureach, primes, twoCol, matching, linProg, sat, chess } = PROBLEMS;
export const MAP = defineClassMap([ureach, reach, primes, twoCol, matching, linProg, sat, chess]);

export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, [], [
    { show: ["p"], marks: { p: "accent" }, caption: "P is every yes/no problem some program answers in at most n^k steps, for a fixed k, on inputs of length n." },
    {
      show: ["primes", "twoCol", "matching", "linProg"],
      marks: { p: "accent", twoCol: "focus", primes: "focus", matching: "focus", linProg: "focus" },
      caption: "2-coloring (just watched), primality, perfect matching and linear programming all have polynomial-time algorithms.",
    },
    {
      show: ["nl", "l", "reach", "ureach"],
      marks: { p: "accent", nl: "dim", l: "dim" },
      caption: "Problems that need only a sliver of memory, like reachability, are in P as well: L and NL sit inside it.",
    },
    {
      show: ["np", "conp", "sat"],
      marks: { p: "accent", np: "focus", conp: "focus", sat: "dim" },
      caption: "P sits inside NP and co-NP: a program that can find the answer can check one. Whether SAT is in P is the open question P vs NP.",
    },
    {
      show: ["pspace", "exptime", "chess"],
      marks: { p: "accent", exptime: "settled", chess: "settled" },
      caption: "One wall is proven: P ≠ EXPTIME. Deciding chess on an n × n board takes exponential time, so it is provably not in P.",
    },
  ]);
}
