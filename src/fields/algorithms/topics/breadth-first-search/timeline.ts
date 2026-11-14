import { createRecorder, type Timeline, type VizMark } from "@/visualization";
import { edgeKey, edgeBetween, graphFrame, adjacentTo, type GraphFrame } from "../../domain/graph-frame";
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
  init: [lineOf(SOURCE, "const level"), lineOf(SOURCE, "const queue")],
  take: [lineOf(SOURCE, "while (queue"), lineOf(SOURCE, "queue.shift()")],
  look: [lineOf(SOURCE, "for (const next"), lineOf(SOURCE, "if (!level.has")],
  seen: lineOf(SOURCE, "if (!level.has"),
  found: [lineOf(SOURCE, "level.set(next"), lineOf(SOURCE, "queue.push(next)")],
  done: lineOf(SOURCE, "return level"),
} as const;

const label = (id: string) => SHAPE.nodes.find((node) => node.id === id)!.label;
const orient = (a: string, b: string) => {
  const edge = edgeBetween(SHAPE, a, b)!;
  return edgeKey(edge.from, edge.to);
};

/**
 * Breadth-first search from the start node, recorded as a timeline. A queue holds the places found but
 * not yet explored; each round takes the one that has waited longest.
 *
 * Colors: accent = found and waiting in the queue, focus = the node being explored (or a road to a
 * place already seen), change = a place just found, settled = explored. The badge is the number of
 * roads from the start.
 */
export function record(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const level = new Map<string, number>([[SEARCH_START, 0]]);
  const parent = new Map<string, string>();
  const queue: string[] = [SEARCH_START];
  const explored: string[] = [];

  const queueText = () => (queue.length === 0 ? "empty" : queue.map(label).join(", "));
  const base = (): GraphFrame => {
    const marks: Record<string, VizMark> = {};
    const edgeMarks: Record<string, VizMark> = {};
    for (const id of queue) marks[id] = "accent";
    for (const id of explored) {
      marks[id] = "settled";
      const from = parent.get(id);
      if (from) edgeMarks[orient(from, id)] = "settled";
    }
    return graphFrame({
      marks,
      edgeMarks,
      badges: Object.fromEntries([...level].map(([id, n]) => [id, String(n)])),
      visited: [...explored],
    });
  };

  rec.step(
    { ...base(), marks: { [SEARCH_START]: "change" } },
    `Start at ${label(SEARCH_START)}. It is 0 roads from itself, so it goes in the queue. The number under a place is how many roads away it is.`,
    [...LINES.init],
  );

  while (queue.length > 0) {
    const current = queue.shift()!;
    const frame = base();
    frame.marks[current] = "focus";
    rec.step(
      frame,
      `Take ${label(current)} from the front of the queue: it has waited longest. Look at every place it connects to.`,
      [...LINES.take],
    );
    explored.push(current);

    for (const next of adjacentTo(SHAPE, current)) {
      if (next === parent.get(current)) continue;
      const seen = level.has(next);
      const step = base();
      step.marks[current] = "focus";
      step.edgeMarks[orient(current, next)] = seen ? "dim" : "change";
      if (seen) {
        step.marks[next] = step.marks[next] ?? "focus";
        rec.step(step, `${label(next)} was already found, so skip it. The visited check is what stops the search from going in circles.`, LINES.seen);
        continue;
      }
      level.set(next, level.get(current)! + 1);
      parent.set(next, current);
      queue.push(next);
      step.marks[next] = "change";
      step.badges = { ...step.badges, [next]: String(level.get(next)) };
      rec.step(
        step,
        `${label(next)} is new: ${level.get(next)} road${level.get(next) === 1 ? "" : "s"} from ${label(SEARCH_START)}. Put it at the back of the queue (${queueText()}).`,
        [...LINES.look, ...LINES.found],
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
    `The queue is empty: every place is explored, level by level. The teal roads are the fewest-roads route to each place, and G is ${level.get("g")} roads away.`,
    LINES.done,
  );
  return rec.done();
}
