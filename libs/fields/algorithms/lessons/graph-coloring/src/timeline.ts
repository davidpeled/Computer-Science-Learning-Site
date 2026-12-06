import { createRecorder, defineGraph, edgeBetween, edgeKey, graphFrame, type GraphFrame, type Timeline, type VizMark } from "@cs/visualization";
import { SOURCE } from "./source";
import { colorGraph, graphOf, type Pick } from "./coloring";

/** The 1-based line of the first line of `source` that contains `needle`. Throws if it is missing. */
function lineOf(source: string, needle: string): number {
  const index = source.split("\n").findIndex((line) => line.includes(needle));
  if (index < 0) throw new Error(`"${needle}" is not in the source.`);
  return index + 1;
}

/**
 * Seven exams. A line joins two exams that share a student, so they cannot be on the same day. Mat, Phy and
 * Che all clash with each other (a triangle), so no schedule can use fewer than three days.
 */
export const SHAPE = defineGraph(
  [
    { id: "mat", label: "Mat", x: 30, y: 18 },
    { id: "phy", label: "Phy", x: 70, y: 18 },
    { id: "che", label: "Che", x: 50, y: 50 },
    { id: "eng", label: "Eng", x: 10, y: 55 },
    { id: "bio", label: "Bio", x: 90, y: 55 },
    { id: "his", label: "His", x: 30, y: 86 },
    { id: "art", label: "Art", x: 70, y: 86 },
  ],
  [
    { from: "mat", to: "phy" },
    { from: "mat", to: "che" },
    { from: "phy", to: "che" },
    { from: "mat", to: "eng" },
    { from: "phy", to: "bio" },
    { from: "che", to: "his" },
    { from: "che", to: "art" },
    { from: "eng", to: "his" },
    { from: "bio", to: "art" },
    { from: "his", to: "art" },
  ],
);

/** The same graph in the shape the lesson's code takes. */
export const GRAPH = graphOf(
  SHAPE.nodes.map((node) => node.id),
  SHAPE.edges.map((edge) => [edge.from, edge.to]),
);

export const LINES = {
  order: [lineOf(SOURCE, "Welsh-Powell"), lineOf(SOURCE, "const order")],
  pick: [lineOf(SOURCE, "for (const node of order)"), lineOf(SOURCE, "const taken"), lineOf(SOURCE, "const free"), lineOf(SOURCE, "color.set(node, free)")],
  done: lineOf(SOURCE, "return color"),
} as const;

const label = (id: string) => SHAPE.nodes.find((node) => node.id === id)!.label;
const list = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);
const keyOf = (a: string, b: string) => {
  const edge = edgeBetween(SHAPE, a, b)!;
  return edgeKey(edge.from, edge.to);
};

/**
 * Welsh-Powell coloring of the exam graph, recorded as a timeline: sort the exams by how many others they clash
 * with, then give each, in that order, the first day none of its scheduled neighbors has. The badge under an exam
 * is its day (its color); the shared marks keep their meaning, so a day is a word, not a fill.
 *
 * Colors: change = the exam just given a day, accent = scheduled neighbors whose days are taken, focus = the clash
 * lines being checked, settled = scheduled earlier.
 */
export function record(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const picks: Pick[] = [];
  const result = colorGraph(GRAPH, (pick) => picks.push(pick));
  const order = picks.map((pick) => pick.node);

  rec.step(
    graphFrame({ badges: Object.fromEntries(GRAPH.nodes.map((id) => [id, String(GRAPH.degree(id))])) }),
    `Seven exams; a line means some student takes both, so they need different days. The number under each exam is how many it clashes with. Welsh-Powell sorts by that number, most first: ${list(order.map(label))}.`,
    [...LINES.order],
  );

  const day = new Map<string, string>();
  for (const pick of picks) {
    const marks: Record<string, VizMark> = {};
    const edgeMarks: Record<string, VizMark> = {};
    for (const id of day.keys()) marks[id] = "settled";
    for (const blocker of pick.blockers) {
      marks[blocker.node] = "accent";
      edgeMarks[keyOf(pick.node, blocker.node)] = "focus";
    }
    day.set(pick.node, pick.color);
    marks[pick.node] = "change";
    const taken = [...new Set(pick.blockers.map((b) => b.color))];
    const why =
      pick.blockers.length === 0
        ? `None of its neighbors has a day yet, so it takes the first one, ${pick.color}.`
        : `It clashes with ${list(pick.blockers.map((b) => `${label(b.node)} (${b.color})`))}. ${list(taken)} ${taken.length === 1 ? "is" : "are"} taken, so it gets the first free day: ${pick.color}.`;
    rec.step(
      graphFrame({ marks, edgeMarks, badges: Object.fromEntries(day), visited: [...day.keys()] }),
      `${label(pick.node)} is next (${GRAPH.degree(pick.node)} clashes). ${why}`,
      [...LINES.pick],
    );
  }

  const used = new Set(result.values());
  rec.step(
    graphFrame({
      marks: Object.fromEntries(GRAPH.nodes.map((id) => [id, "settled"])),
      badges: Object.fromEntries(result),
      visited: order,
    }),
    `Every exam has a day and no line joins two exams on the same day. ${used.size} days in all, and that is the best possible here: Mat, Phy and Che all clash with each other, so they alone need three.`,
    LINES.done,
  );
  return rec.done();
}
