import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { defineGraph, edgeBetween, edgeKey, graphFrame, neighborsOf, type GraphFrame } from "@cs/algorithms-shared";
import { SOURCE } from "./source";

/** The 1-based line of the first line of `source` that contains `needle`. Throws if it is missing. */
function lineOf(source: string, needle: string): number {
  const index = source.split("\n").findIndex((line) => line.includes(needle));
  if (index < 0) throw new Error(`"${needle}" is not in the source.`);
  return index + 1;
}

/**
 * A small road map. Positions are percents of the stage and the numbers are the cost of each road.
 * Fewer roads is not always cheaper, and the goal, G, is on the right.
 */
export const SHAPE = defineGraph(
  [
    { id: "a", label: "A", x: 10, y: 50 },
    { id: "b", label: "B", x: 32, y: 14 },
    { id: "c", label: "C", x: 32, y: 80 },
    { id: "d", label: "D", x: 58, y: 14 },
    { id: "e", label: "E", x: 58, y: 50 },
    { id: "f", label: "F", x: 58, y: 80 },
    { id: "g", label: "G", x: 90, y: 50 },
  ],
  [
    { from: "a", to: "b", weight: 3 },
    { from: "a", to: "c", weight: 4 },
    { from: "b", to: "d", weight: 4 },
    { from: "b", to: "e", weight: 7 },
    { from: "c", to: "e", weight: 4 },
    { from: "c", to: "f", weight: 7 },
    { from: "d", to: "g", weight: 8 },
    { from: "e", to: "g", weight: 4 },
    { from: "f", to: "g", weight: 5 },
  ],
);

export const START = "a";
export const GOAL = "g";

/**
 * The guess ("heuristic"): roughly how far each place is from G as the crow flies. It never promises
 * more than the truth (admissible) and never drops by more than a road costs (consistent), which is
 * what makes the first arrival at G the cheapest. The test checks both.
 */
export const HEURISTIC: Record<string, number> = { a: 10, b: 10, c: 7, d: 6, e: 3, f: 4, g: 0 };

/** The guess for a node. Throws for a node that has none, so a typo cannot become NaN. */
export function guess(id: string): number {
  const value = HEURISTIC[id];
  if (value === undefined) throw new Error(`No guess for node "${id}".`);
  return value;
}

/** Line numbers in the lesson's SOURCE excerpt, looked up by text. */
export const LINES = {
  init: [lineOf(SOURCE, "const g = new Map"), lineOf(SOURCE, "const open")],
  pick: [lineOf(SOURCE, "while (open"), lineOf(SOURCE, "const current")],
  arrive: lineOf(SOURCE, "if (current === goal)"),
  take: lineOf(SOURCE, "open.splice"),
  look: [lineOf(SOURCE, "for (const [next"), lineOf(SOURCE, "const through")],
  better: [lineOf(SOURCE, "if (through <"), lineOf(SOURCE, "g.set(next, through)"), lineOf(SOURCE, "open.push(next)")],
  notBetter: lineOf(SOURCE, "if (through <"),
} as const;

const label = (id: string) => SHAPE.nodes.find((node) => node.id === id)!.label;
const orient = (a: string, b: string) => {
  const edge = edgeBetween(SHAPE, a, b)!;
  return edgeKey(edge.from, edge.to);
};

/**
 * A* from the start to the goal, recorded as a timeline. Each place gets a score f = g + h: g is the
 * cost paid to get there so far, h is the guess of what is left. Each round expands the open place
 * with the lowest f, so the search leans toward the goal instead of spreading in every direction.
 *
 * Colors: accent = found and waiting in the open list, focus = the place being expanded (or a road
 * that was no better), change = a cheaper way found, settled = expanded, and at the end the route.
 * The badge under a place is its f.
 */
export function record(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const g = new Map<string, number>([[START, 0]]);
  const parent = new Map<string, string>();
  const open: string[] = [START];
  const expanded: string[] = [];

  const f = (id: string) => g.get(id)! + guess(id);
  const sum = (id: string) => `${g.get(id)} + ${guess(id)} = ${f(id)}`;
  const openText = () => open.map((id) => `${label(id)} ${f(id)}`).join(", ");

  const base = (): GraphFrame => {
    const marks: Record<string, VizMark> = {};
    const edgeMarks: Record<string, VizMark> = {};
    for (const id of open) marks[id] = "accent";
    for (const id of expanded) {
      marks[id] = "settled";
      const from = parent.get(id);
      if (from) edgeMarks[orient(from, id)] = "settled";
    }
    return graphFrame({
      marks,
      edgeMarks,
      badges: Object.fromEntries([...g.keys()].map((id) => [id, String(f(id))])),
      visited: [...expanded],
    });
  };

  rec.step(
    { ...base(), marks: { [START]: "change" } },
    `We want the cheapest route from ${label(START)} to ${label(GOAL)}. Every place gets a score f = g + h: g is what it cost to get there, h is a guess of what is left. ${label(START)} costs 0 so far and is guessed ${guess(START)} from ${label(GOAL)}, so f = ${sum(START)}. It is the only place on the open list.`,
    [...LINES.init],
  );

  for (;;) {
    // The choice: the open place with the lowest f (the earliest found wins a tie).
    const current = open.reduce((best, id) => (f(id) < f(best) ? id : best));
    const frame = base();
    frame.marks[current] = "focus";
    if (current === GOAL) {
      rec.step(frame, `Take ${label(current)}: it has the lowest f (${f(current)}) of the open places, and it is the goal. Its cost so far, ${g.get(current)}, is the cheapest route.`, [...LINES.pick, LINES.arrive]);
      break;
    }
    rec.step(
      frame,
      `Open list: ${openText()}. Take ${label(current)}, the lowest f (${f(current)}). Expand it by looking at every road out of it.`,
      [...LINES.pick],
    );
    open.splice(open.indexOf(current), 1);
    expanded.push(current);

    for (const next of neighborsOf(SHAPE, current)) {
      if (parent.get(current) === next.id) continue;
      const through = g.get(current)! + next.weight;
      const old = g.get(next.id);
      const improved = old === undefined || through < old;
      const step = base();
      step.edgeMarks[orient(current, next.id)] = improved ? "change" : "focus";
      if (!improved) {
        step.marks[next.id] = step.marks[next.id] ?? "focus";
        rec.step(step, `Through ${label(current)}, ${label(next.id)} would cost ${through}, no better than the ${old} we already have. Keep ${old}.`, [...LINES.look, LINES.notBetter]);
        continue;
      }
      g.set(next.id, through);
      parent.set(next.id, current);
      if (!open.includes(next.id)) open.push(next.id);
      step.marks[next.id] = "change";
      step.badges = { ...step.badges, [next.id]: String(f(next.id)) };
      rec.step(
        step,
        old === undefined
          ? `${label(next.id)} is new: g = ${g.get(current)} + ${next.weight} = ${through}, and the guess to ${label(GOAL)} is ${guess(next.id)}, so f = ${sum(next.id)}. Add it to the open list.`
          : `A cheaper way to ${label(next.id)}: g = ${through}, down from ${old}. Its f is now ${sum(next.id)}.`,
        [...LINES.look, ...LINES.better],
      );
    }
  }

  // The finished state: the route in teal, everything else dimmed.
  const route = [GOAL];
  for (let at = parent.get(GOAL); at !== undefined; at = parent.get(at)) route.unshift(at);
  const last = graphFrame({ badges: base().badges, visited: [...expanded, GOAL] });
  for (const node of SHAPE.nodes) if (g.has(node.id)) last.marks[node.id] = route.includes(node.id) ? "settled" : "dim";
  for (const edge of SHAPE.edges) {
    const key = edgeKey(edge.from, edge.to);
    const onRoute = route.some((id, i) => i > 0 && orient(route[i - 1]!, id) === key);
    last.edgeMarks[key] = onRoute ? "settled" : "dim";
  }
  const skipped = SHAPE.nodes.filter((node) => !expanded.includes(node.id) && node.id !== GOAL).map((node) => node.id);
  rec.step(
    last,
    `The cheapest route is ${route.map(label).join(", ")}, costing ${g.get(GOAL)}. A* expanded only ${expanded.length} places before reaching ${label(GOAL)}; ${skipped.map(label).join(", ")} were never expanded, and ${skipped.filter((id) => !g.has(id)).map(label).join(", ")} was never even found. Dijkstra would have expanded every place cheaper than ${g.get(GOAL)}.`,
    [LINES.arrive],
  );
  return rec.done();
}
