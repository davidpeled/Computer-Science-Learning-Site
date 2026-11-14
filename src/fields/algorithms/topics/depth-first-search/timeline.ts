import { createRecorder, type Timeline, type VizMark } from "@/visualization";
import { edgeBetween, edgeKey, graphFrame, adjacentTo, type GraphFrame } from "../../domain/graph-frame";
import { SEARCH_SHAPE, SEARCH_START } from "../../domain/search-graph";
import { SOURCE } from "./source";

export const SHAPE = SEARCH_SHAPE;

/** The 1-based line of the first line of `source` that contains `needle`. Throws if it is missing. */
function lineOf(source: string, needle: string): number {
  const index = source.split("\n").findIndex((line) => line.includes(needle));
  if (index < 0) throw new Error(`"${needle}" is not in the source.`);
  return index + 1;
}

/** Line numbers in the lesson's SOURCE excerpt, looked up by text. */
export const LINES = {
  enter: lineOf(SOURCE, "seen.add(current)"),
  look: [lineOf(SOURCE, "for (const next"), lineOf(SOURCE, "if (!seen.has")],
  seen: lineOf(SOURCE, "if (!seen.has"),
  dive: lineOf(SOURCE, "depthFirstSearch(graph, next"),
  back: lineOf(SOURCE, "return seen"),
} as const;

const label = (id: string) => SHAPE.nodes.find((node) => node.id === id)!.label;
const orient = (a: string, b: string) => {
  const edge = edgeBetween(SHAPE, a, b)!;
  return edgeKey(edge.from, edge.to);
};

/**
 * Depth-first search from the start node, recorded as a timeline. It follows one road as far as it
 * goes; when a place has nothing new left, it backs up to the last place that still has a choice.
 *
 * Colors: accent = on the current path (the call stack), focus = the node being looked at (or a road to
 * a place already seen), change = the road just taken, settled = finished and backed out of. The
 * badge is the order in which the place was first reached.
 */
export function record(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const order = new Map<string, number>();
  const parent = new Map<string, string>();
  const path: string[] = [];
  const finished: string[] = [];
  const entered: string[] = [];

  const base = (): GraphFrame => {
    const marks: Record<string, VizMark> = {};
    const edgeMarks: Record<string, VizMark> = {};
    for (const id of path) {
      marks[id] = "accent";
      const from = parent.get(id);
      if (from) edgeMarks[orient(from, id)] = "accent";
    }
    for (const id of finished) {
      marks[id] = "settled";
      const from = parent.get(id);
      if (from) edgeMarks[orient(from, id)] = "settled";
    }
    return graphFrame({
      marks,
      edgeMarks,
      badges: Object.fromEntries([...order].map(([id, n]) => [id, String(n)])),
      visited: [...entered],
    });
  };

  const visit = (current: string, from?: string) => {
    if (from) parent.set(current, from);
    order.set(current, order.size + 1);
    entered.push(current);
    path.push(current);
    const frame = base();
    frame.marks[current] = "focus";
    rec.step(
      frame,
      from
        ? `Go to ${label(current)} and mark it seen: it is number ${order.get(current)}. Now look for a road from here that leads somewhere new.`
        : `Start at ${label(current)} and mark it seen. The number under a place is the order it was reached.`,
      LINES.enter,
    );

    for (const next of adjacentTo(SHAPE, current)) {
      if (next === from) continue;
      if (order.has(next)) {
        const step = base();
        step.marks[current] = "focus";
        step.edgeMarks[orient(current, next)] = "dim";
        rec.step(step, `${label(next)} is already seen, so skip this road. The seen check is what stops the search from going in circles.`, LINES.seen);
        continue;
      }
      const step = base();
      step.marks[current] = "focus";
      step.marks[next] = "change";
      step.edgeMarks[orient(current, next)] = "change";
      rec.step(step, `${label(next)} is new. Do not look at ${label(current)}'s other roads yet: go deeper, to ${label(next)}.`, [...LINES.look, LINES.dive]);
      visit(next, current);
      const back = base();
      back.marks[current] = "focus";
      rec.step(back, `Back at ${label(current)}. Is there another road from here that leads somewhere new?`, LINES.look[0]);
    }

    path.pop();
    finished.push(current);
    rec.step(
      base(),
      from
        ? `${label(current)} has no new roads left. It is finished, so back up to ${label(from)}.`
        : `${label(current)} has no new roads left, and there is nowhere to back up to. The search is over.`,
      LINES.back,
    );
  };

  visit(SEARCH_START);

  const last = base();
  for (const edge of SHAPE.edges) {
    const key = edgeKey(edge.from, edge.to);
    if (!last.edgeMarks[key]) last.edgeMarks[key] = "dim";
  }
  rec.step(
    last,
    `Every place is reached. The teal roads are the path the search took: it ran all the way to G (number ${order.get("g")}) before it ever looked at C.`,
    LINES.back,
  );
  return rec.done();
}
