import { adjacentTo, createRecorder, defineGraph, edgeBetween, edgeKey, graphFrame, type GraphFrame, type GraphShape, type Timeline, type VizMark } from "@cs/visualization";
import { lineOf } from "@cs/logic-shared";
import { EDGES, NODES } from "./lesson-data";
import { REACH_SOURCE } from "./source";

const line = (needle: string) => lineOf(REACH_SOURCE, needle);
export const REACH_LINES = {
  start: line("function reachable"),
  seed: line("const X = new Set([a]);"),
  add: line("if (!X.has(v))"),
  done: line("return X.has(b);"),
} as const;

export const NETWORK: GraphShape = defineGraph(NODES, EDGES);

export interface Graph {
  neighbours: (x: string) => string[];
}
export const asGraph = (shape: GraphShape): Graph => ({ neighbours: (x) => adjacentTo(shape, x) });

const key = (shape: GraphShape, a: string, b: string) => {
  const edge = edgeBetween(shape, a, b)!;
  return edgeKey(edge.from, edge.to);
};

/** The smallest set that holds `from` and is closed under E, in the order the code adds its elements. */
export function closure(shape: GraphShape, from: string): { order: string[]; via: Record<string, string> } {
  const order = [from];
  const via: Record<string, string> = {};
  const queue = [from];
  while (queue.length > 0) {
    const u = queue.shift()!;
    for (const v of adjacentTo(shape, u)) {
      if (!order.includes(v)) {
        order.push(v);
        via[v] = u;
        queue.push(v);
      }
    }
  }
  return { order, via };
}

/**
 * Building the smallest X that holds `from` and is closed under E, one element at a time, then reading off
 * whether `to` is in it.
 *
 * Marks: settled = in X; change = the element just added, and the edge that forced it; accent = the target;
 * dim = outside X at the end.
 */
export function recordReach(shape: GraphShape, from: string, to: string): Timeline<GraphFrame> {
  const { order, via } = closure(shape, from);
  const rec = createRecorder<GraphFrame>();
  const marks: Record<string, VizMark> = { [to]: "accent" };
  const edgeMarks: Record<string, VizMark> = {};
  const visited: string[] = [];
  const frame = (extra: Partial<GraphFrame> = {}) => graphFrame({ marks: { ...marks, ...extra.marks }, edgeMarks: { ...edgeMarks, ...extra.edgeMarks }, visited: [...visited] });

  rec.step(
    frame(),
    `Is ${to} reachable from ${from}? First-order logic has no formula for this in every graph. Second-order logic quantifies over sets: ${to} is reachable when every set X that holds ${from} and is closed under E (it holds both ends of an edge as soon as it holds one) also holds ${to}.`,
    REACH_LINES.start,
  );
  for (const v of order) {
    marks[v] = "settled";
    visited.push(v);
    if (v === from) {
      rec.step(frame({ marks: { [v]: "change" } }), `X must hold ${from}: start with X = {${from}}.`, REACH_LINES.seed);
      continue;
    }
    const k = key(shape, via[v]!, v);
    edgeMarks[k] = "settled";
    rec.step(frame({ marks: { [v]: "change" }, edgeMarks: { [k]: "change" } }), `${via[v]} is in X and the edge ${via[v]}–${v} leaves it, so a closed X must hold ${v} too. X = {${visited.join(", ")}}.`, REACH_LINES.add);
  }
  const reached = order.includes(to);
  if (!reached) for (const node of shape.nodes) if (!order.includes(node.id)) marks[node.id] = node.id === to ? "change" : "dim";
  rec.step(
    frame(),
    reached
      ? `No edge leaves X now, so it is closed, and it holds ${to}. Every closed set holding ${from} contains this one, so they all hold ${to}: ${to} is reachable.`
      : `No edge leaves X = {${visited.join(", ")}}: it holds ${from}, it is closed under E, and it does not hold ${to}. That one set is a counterexample to “every such X holds ${to}”, so ${to} is not reachable from ${from}.`,
    REACH_LINES.done,
  );
  return rec.done();
}
