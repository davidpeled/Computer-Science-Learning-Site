import { createRecorder, type Timeline, type VizMark } from "@/visualization";
import { defineGraph, edgeBetween, edgeKey, graphFrame, neighborsOf, type GraphFrame } from "../../domain/graph-frame";
import { SOURCE } from "./source";

/** The 1-based line of the first line of `source` that contains `needle`. Throws if it is missing. */
function lineOf(source: string, needle: string): number {
  const index = source.split("\n").findIndex((line) => line.includes(needle));
  if (index < 0) throw new Error(`"${needle}" is not in the source.`);
  return index + 1;
}

/**
 * A small road map. Positions are percents of the stage. The numbers are the cost of each road
 * (minutes of driving): the cheapest route from A is not always the one with the fewest roads.
 */
export const SHAPE = defineGraph(
  [
    { id: "a", label: "A", x: 10, y: 50 },
    { id: "b", label: "B", x: 35, y: 14 },
    { id: "c", label: "C", x: 35, y: 86 },
    { id: "d", label: "D", x: 65, y: 14 },
    { id: "f", label: "F", x: 65, y: 86 },
    { id: "e", label: "E", x: 90, y: 50 },
  ],
  [
    { from: "a", to: "b", weight: 7 },
    { from: "a", to: "c", weight: 9 },
    { from: "b", to: "c", weight: 10 },
    { from: "b", to: "d", weight: 15 },
    { from: "c", to: "d", weight: 11 },
    { from: "c", to: "f", weight: 2 },
    { from: "d", to: "e", weight: 6 },
    { from: "f", to: "e", weight: 7 },
  ],
);

export const START = "a";

/** Line numbers in the lesson's SOURCE excerpt, looked up by text. */
export const LINES = {
  init: [lineOf(SOURCE, "const dist"), lineOf(SOURCE, "dist.set(start, 0)")],
  pick: lineOf(SOURCE, "const current"),
  settle: lineOf(SOURCE, "done.add(current)"),
  look: [lineOf(SOURCE, "for (const [next"), lineOf(SOURCE, "const through")],
  better: [lineOf(SOURCE, "if (through <"), lineOf(SOURCE, "dist.set(next, through)")],
  notBetter: lineOf(SOURCE, "if (through <"),
  done: lineOf(SOURCE, "return dist"),
} as const;

const label = (id: string) => SHAPE.nodes.find((node) => node.id === id)!.label;

/**
 * Dijkstra's algorithm from the start node, recorded as a timeline. Each round it makes the greedy choice:
 * settle the closest node it has not finished, then check whether going through it makes any
 * neighbor cheaper to reach.
 *
 * Colors: accent = reached but not final, focus = the road or node being looked at, change = a distance
 * that just improved, settled = final (its distance can never get better), dim = a road that is not
 * part of any shortest route at the end.
 */
export function record(): Timeline<GraphFrame> {
  const start = START;
  const rec = createRecorder<GraphFrame>();
  const dist = new Map(SHAPE.nodes.map((node) => [node.id, Infinity]));
  const parent = new Map<string, string>();
  const done: string[] = [];
  dist.set(start, 0);

  const show = (id: string) => (dist.get(id)! === Infinity ? "∞" : String(dist.get(id)));
  /** The frame every step starts from: finished nodes teal, reached nodes accent, route-so-far edges teal. */
  const base = (): GraphFrame => {
    const marks: Record<string, VizMark> = {};
    const edgeMarks: Record<string, VizMark> = {};
    for (const node of SHAPE.nodes) if (dist.get(node.id)! < Infinity) marks[node.id] = "accent";
    for (const id of done) {
      marks[id] = "settled";
      const from = parent.get(id);
      if (from) edgeMarks[edgeKey(...orientation(from, id))] = "settled";
    }
    return graphFrame({
      marks,
      edgeMarks,
      badges: Object.fromEntries(SHAPE.nodes.map((node) => [node.id, show(node.id)])),
      visited: [...done],
    });
  };
  const orientation = (a: string, b: string): [string, string] => {
    const edge = edgeBetween(SHAPE, a, b)!;
    return [edge.from, edge.to];
  };

  rec.step(
    { ...base(), marks: { [start]: "focus" } },
    `We want the cheapest route from ${label(start)} to every other place. Every distance starts at ∞ (unknown), except ${label(start)}, which is 0.`,
    [...LINES.init],
  );

  while (done.length < SHAPE.nodes.length) {
    // The greedy choice: the unfinished node with the smallest known distance.
    const current = SHAPE.nodes
      .filter((node) => !done.includes(node.id) && dist.get(node.id)! < Infinity)
      .reduce((best, node) => (dist.get(node.id)! < dist.get(best.id)! ? node : best)).id;
    const others = SHAPE.nodes.filter((node) => !done.includes(node.id) && node.id !== current && dist.get(node.id)! < Infinity);
    done.push(current);
    rec.step(
      { ...base(), marks: { ...base().marks, [current]: "settled" } },
      done.length === 1
        ? `Greedy choice: take the closest unfinished node, ${label(current)} at 0. Nothing can be cheaper than the start, so it is final.`
        : others.length === 0
          ? `${label(current)} is the only reached node left (distance ${dist.get(current)}), so it is final.`
          : `Greedy choice: ${label(current)} has the smallest distance among the nodes we have reached (${dist.get(current)}). Any other route to it must pass through a node that is already farther, so ${label(current)} is final.`,
      [LINES.pick, LINES.settle],
    );

    for (const next of neighborsOf(SHAPE, current)) {
      if (done.includes(next.id)) continue;
      const through = dist.get(current)! + next.weight;
      const old = dist.get(next.id)!;
      const [from, to] = orientation(current, next.id);
      const improved = through < old;
      if (improved) {
        dist.set(next.id, through);
        parent.set(next.id, current);
      }
      const frame = base();
      frame.marks[next.id] = improved ? "change" : "focus";
      frame.edgeMarks[edgeKey(from, to)] = improved ? "change" : "focus";
      rec.step(
        frame,
        improved
          ? `Through ${label(current)}, ${label(next.id)} costs ${dist.get(current)} + ${next.weight} = ${through}${old === Infinity ? ", the first route we know" : `, cheaper than ${old}`}. Keep it.`
          : `Through ${label(current)}, ${label(next.id)} would cost ${dist.get(current)} + ${next.weight} = ${through}, no better than ${old}. Keep ${old}.`,
        improved ? [...LINES.look, ...LINES.better] : [...LINES.look, LINES.notBetter],
      );
    }
  }

  const last = base();
  for (const edge of SHAPE.edges) {
    const key = edgeKey(edge.from, edge.to);
    if (!last.edgeMarks[key]) last.edgeMarks[key] = "dim";
  }
  rec.step(
    last,
    `Every node is final. The teal roads are the cheapest routes from ${label(start)}. D costs ${dist.get("d")} by A, C, D, not 22 by A, B, D: fewer roads is not the same as cheaper.`,
    LINES.done,
  );
  return rec.done();
}
