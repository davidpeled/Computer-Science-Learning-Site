import { createRecorder, defineGraph, edgeKey, graphFrame, type GraphFrame, type Timeline, type VizMark } from "@cs/visualization";
import { lineOf } from "@cs/data-structures-shared";
import { SOURCE } from "./source";

/** Six friends and who knows whom. Undirected: if A knows B, B knows A. Edges are added in this order. */
export const SHAPE = defineGraph(
  [
    { id: "a", label: "A", x: 10, y: 50 },
    { id: "b", label: "B", x: 36, y: 18 },
    { id: "c", label: "C", x: 36, y: 82 },
    { id: "d", label: "D", x: 64, y: 18 },
    { id: "e", label: "E", x: 64, y: 82 },
    { id: "f", label: "F", x: 90, y: 50 },
  ],
  [
    { from: "a", to: "b" },
    { from: "a", to: "c" },
    { from: "b", to: "c" },
    { from: "b", to: "d" },
    { from: "c", to: "e" },
    { from: "d", to: "e" },
    { from: "d", to: "f" },
  ],
);

/** The questions the lesson asks once the graph is built. */
export const NEIGHBORS_OF = "d";
export const EDGE_QUESTIONS: [string, string][] = [
  ["a", "e"],
  ["b", "c"],
];

/** Line numbers in the lesson's SOURCE excerpt, looked up by text. */
export const LINES = {
  map: lineOf(SOURCE, "private neighbors"),
  addEdge: [lineOf(SOURCE, "addEdge(a: string"), lineOf(SOURCE, "this.addNode(a)"), lineOf(SOURCE, "this.addNode(b)")],
  both: [lineOf(SOURCE, "this.neighbors.get(a)!.add(b)"), lineOf(SOURCE, "this.neighbors.get(b)!.add(a)")],
  neighbors: [lineOf(SOURCE, "neighborsOf(id: string)"), lineOf(SOURCE, "return [...(this.neighbors")],
  hasEdge: [lineOf(SOURCE, "hasEdge(a: string"), lineOf(SOURCE, "return this.neighbors.get(a)?.has(b)")],
} as const;

const label = (id: string) => SHAPE.nodes.find((node) => node.id === id)!.label;

/**
 * Building the adjacency list one edge at a time, then asking it two kinds of question. The badge under
 * each node is its list of neighbors, so the picture and the data structure can be read side by side.
 *
 * Colors: change = the edge being added and the two lists it goes into, settled = edges already in the
 * graph, dim = edges not added yet, focus = what a question looks at, accent = the answer.
 */
export function record(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const lists = new Map<string, string[]>(SHAPE.nodes.map((node) => [node.id, []]));
  const added = new Set<string>();

  const badges = () =>
    Object.fromEntries([...lists].filter(([, list]) => list.length > 0).map(([id, list]) => [id, list.map(label).join(" ")]));
  const base = (): GraphFrame => {
    const edgeMarks: Record<string, VizMark> = {};
    for (const edge of SHAPE.edges) {
      const key = edgeKey(edge.from, edge.to);
      edgeMarks[key] = added.has(key) ? "settled" : "dim";
    }
    return graphFrame({ edgeMarks, badges: badges() });
  };
  const listText = (id: string) => (lists.get(id)!.length ? lists.get(id)!.map(label).join(", ") : "nobody");

  rec.step(
    base(),
    `Six people, A to F. A graph stores them as nodes and each friendship as an edge. Nothing is linked yet, so every node's list of neighbors is empty. The grey lines are the friendships still to come.`,
    [LINES.map],
  );

  SHAPE.edges.forEach((edge, index) => {
    const key = edgeKey(edge.from, edge.to);
    added.add(key);
    lists.get(edge.from)!.push(edge.to);
    lists.get(edge.to)!.push(edge.from);
    const frame = base();
    frame.edgeMarks[key] = "change";
    frame.marks = { [edge.from]: "change", [edge.to]: "change" };
    const what =
      index === 0
        ? `${label(edge.from)} and ${label(edge.to)} are friends. The edge has no direction, so it goes into both lists: ${label(edge.to)} joins ${label(edge.from)}'s list and ${label(edge.from)} joins ${label(edge.to)}'s. The letters under a node are its list.`
        : `Add ${label(edge.from)}–${label(edge.to)}. ${label(edge.from)}'s list is now ${listText(edge.from)}; ${label(edge.to)}'s is ${listText(edge.to)}.`;
    rec.step(frame, what, index === 0 ? [...LINES.addEdge, ...LINES.both] : [...LINES.both]);
  });

  rec.step(
    base(),
    `All ${SHAPE.edges.length} friendships are in. Each one is stored twice, once in each list, so the lists hold ${SHAPE.edges.length * 2} entries in total. There is no root and no order: any node can be a starting point.`,
    [LINES.map],
  );

  // Who are D's friends? Read one list.
  {
    const frame = base();
    frame.marks = { [NEIGHBORS_OF]: "focus" };
    for (const id of lists.get(NEIGHBORS_OF)!) {
      frame.marks[id] = "accent";
      const edge = SHAPE.edges.find((e) => (e.from === NEIGHBORS_OF && e.to === id) || (e.to === NEIGHBORS_OF && e.from === id))!;
      frame.edgeMarks[edgeKey(edge.from, edge.to)] = "focus";
    }
    rec.step(
      frame,
      `Who are ${label(NEIGHBORS_OF)}'s friends? Read ${label(NEIGHBORS_OF)}'s list and you have them: ${listText(NEIGHBORS_OF)}. The work is the length of that one list, not the size of the whole graph.`,
      [...LINES.neighbors],
    );
  }

  for (const [a, b] of EDGE_QUESTIONS) {
    const yes = lists.get(a)!.includes(b);
    const frame = base();
    frame.marks = { [a]: "focus", [b]: yes ? "accent" : "focus" };
    if (yes) {
      const edge = SHAPE.edges.find((e) => (e.from === a && e.to === b) || (e.from === b && e.to === a))!;
      frame.edgeMarks[edgeKey(edge.from, edge.to)] = "accent";
    }
    rec.step(
      frame,
      `Are ${label(a)} and ${label(b)} friends? Look up ${label(b)} in ${label(a)}'s list (${listText(a)}): ${yes ? "yes, they are linked." : `no. ${label(a)} and ${label(b)} can still reach each other through friends, but finding that path is a search, which is what breadth-first search does.`}`,
      [...LINES.hasEdge],
    );
  }

  return rec.done();
}

/** The adjacency matrix of SHAPE: rows and columns in node order, 1 where two nodes are linked. */
export function adjacencyMatrix(): number[][] {
  const index = new Map(SHAPE.nodes.map((node, i) => [node.id, i]));
  const matrix = SHAPE.nodes.map(() => SHAPE.nodes.map(() => 0));
  for (const edge of SHAPE.edges) {
    matrix[index.get(edge.from)!]![index.get(edge.to)!] = 1;
    matrix[index.get(edge.to)!]![index.get(edge.from)!] = 1;
  }
  return matrix;
}
