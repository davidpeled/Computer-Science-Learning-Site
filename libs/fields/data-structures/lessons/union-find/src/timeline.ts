import {
  createRecorder,
  defineGraph,
  diagramFrame,
  edgeKey,
  graphFrame,
  type DiagramFrame,
  type GraphFrame,
  type Timeline,
  type VizMark,
} from "@cs/visualization";
import { lineOf } from "@cs/data-structures-shared";
import { KRUSKAL_SOURCE, SOURCE } from "./source";
import { UnionFind } from "./union-find";

const at = (needle: string, nth = 1) => lineOf(SOURCE, needle, nth);
const kat = (needle: string) => lineOf(KRUSKAL_SOURCE, needle);

export const LINES = {
  add: [at("this.parent.set(x, x)"), at("this.size.set(x, 1)")],
  walk: [at("let root = x"), at("while (this.parent.get(root) !== root)")],
  compress: [at("while (x !== root)"), at("this.parent.set(x, root)")],
  finds: [at("let ra = this.find(a)"), at("let rb = this.find(b)")],
  same: at("if (ra === rb) return false"),
  bySize: at("if (this.size.get(ra)! < this.size.get(rb)!)"),
  link: [at("this.parent.set(rb, ra)"), at("this.size.set(ra, this.size.get(ra)!")],
} as const;

export const KRUSKAL_LINES = {
  setup: [kat("const groups = new UnionFind()"), kat("for (const node of nodes) groups.add(node)")],
  sort: kat("const cheapestFirst"),
  take: [kat("for (const edge of cheapestFirst)"), kat("if (groups.union(edge.from, edge.to)) tree.push(edge)")],
  skip: [kat("if (groups.union(edge.from, edge.to)) tree.push(edge)"), kat("// union returned false")],
  stop: kat("if (tree.length === nodes.length - 1) break"),
  done: kat("return tree"),
} as const;

/* ───────────────────────────── The forest ──────────────────────────── */

const NODES = ["a", "b", "c", "d", "e", "f"] as const;
type Item = (typeof NODES)[number];

/** Every parent pointer the run ever has, child → parent. Edge ids are `child-parent`. */
const POINTERS: [Item, Item][] = [
  ["b", "a"],
  ["d", "c"],
  ["f", "e"],
  ["c", "a"],
  ["d", "a"],
  ["e", "a"],
  ["f", "a"],
];

/**
 * Six items as boxes that never move, and the parent pointers between them as arrows (child → parent). An arrow
 * is hidden until the pointer is set, and hidden again when path compression redirects it. The run is
 * FOREST_UNIONS from union-find.ts, checked against the real code in the test.
 *
 * Colors: accent = a root (it names its group), focus = the path find is walking, change = a pointer just set,
 * settled = the answer of this step.
 */
export function recordForest(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const base = diagramFrame(
    [
      { id: "a", label: "A", kind: "object", x: 50, y: 14 },
      { id: "b", label: "B", kind: "object", x: 88, y: 14 },
      { id: "c", label: "C", kind: "object", x: 20, y: 50 },
      { id: "d", label: "D", kind: "object", x: 35, y: 86 },
      { id: "e", label: "E", kind: "object", x: 80, y: 50 },
      { id: "f", label: "F", kind: "object", x: 65, y: 86 },
    ],
    POINTERS.map(([child, parent]) => ({ id: `${child}-${parent}`, from: child, to: parent, kind: "uses" as const })),
  );
  const parent = new Map<Item, Item>(NODES.map((id) => [id, id]));
  const roots = () => NODES.filter((id) => parent.get(id) === id);

  /** The frame for the current pointers: roots in accent, then the step's own marks on top. */
  const step = (marks: Record<string, VizMark>, caption: string, line: number | readonly number[]) => {
    const frame: DiagramFrame = { ...base, marks: {}, hidden: [] };
    for (const root of roots()) frame.marks[root] = "accent";
    Object.assign(frame.marks, marks);
    frame.hidden = POINTERS.filter(([child, to]) => parent.get(child) !== to).map(([child, to]) => `${child}-${to}`);
    rec.step(frame, caption, typeof line === "number" ? line : [...line]);
  };

  step({}, "Six items, A to F, each added on its own. Every item is its own parent, so each one is the root of a group of one. Roots are in the field color.", LINES.add);

  parent.set("b", "a");
  step(
    { "b-a": "change", b: "change" },
    "union(A, B). find(A) is A and find(B) is B: two different roots, so two different groups. Both groups have one item, so B is put under A. One pointer is the whole merge.",
    LINES.link,
  );

  parent.set("d", "c");
  step({ "d-c": "change", d: "change" }, "union(C, D) does the same: D now points at C. Three items have merged into two groups so far.", LINES.link);

  parent.set("f", "e");
  step({ "f-e": "change", f: "change" }, "union(E, F): F points at E. Now there are three groups of two, each named by its root: A, C and E.", LINES.link);

  step(
    { b: "focus", "b-a": "focus", a: "settled", d: "focus", "d-c": "focus", c: "settled" },
    "union(B, D). First each side finds its root: from B, follow the arrow to A; from D, follow the arrow to C. Different roots, so B and D are in different groups.",
    [...LINES.finds, ...LINES.walk],
  );

  parent.set("c", "a");
  step(
    { "c-a": "change", c: "change" },
    "Both groups have two items, so C goes under A. Only the root moves: D still points at C, and through C it now reaches A. The group {A, B, C, D} is one tree.",
    [LINES.bySize, ...LINES.link],
  );

  step(
    { f: "focus", "f-e": "focus", e: "settled", d: "focus", "d-c": "focus", c: "focus", "c-a": "focus", a: "settled" },
    "union(F, D). find(F) takes one hop to E. find(D) has to walk two: D to C, then C to A. The deeper a tree, the longer find walks.",
    [...LINES.finds, ...LINES.walk],
  );

  parent.set("d", "a");
  step(
    { "d-a": "change", d: "change", a: "settled" },
    "Path compression: on its way back, find points every item it passed straight at the root. D now points at A, so the next find(D) is one hop.",
    LINES.compress,
  );

  parent.set("e", "a");
  step(
    { "e-a": "change", e: "change" },
    "Root E has a group of 2 and root A a group of 4, so the smaller group goes under the bigger one: E points at A. Keeping the bigger root on top keeps trees shallow.",
    [LINES.bySize, ...LINES.link],
  );

  parent.set("f", "a");
  step(
    { b: "focus", "b-a": "focus", "f-a": "change", f: "change", a: "settled" },
    "union(B, F). find(B) is one hop to A. find(F) walks F to E to A, then compresses: F now points straight at A.",
    [...LINES.finds, ...LINES.compress],
  );

  step(
    { a: "settled", b: "settled", f: "settled" },
    "Both roots are A: B and F are already in the same group, so union returns false and changes nothing. That answer is what Kruskal's algorithm below relies on.",
    LINES.same,
  );

  step(
    Object.fromEntries(POINTERS.filter(([child, to]) => parent.get(child) === to).map(([child, to]) => [`${child}-${to}`, "settled" as const])),
    "One group, rooted at A, and every item is one hop from it. Union by size and path compression together keep find so short that, in practice, every call costs a step or two.",
    LINES.walk,
  );

  return rec.done();
}

/** The pointers the forest ends with, child → parent, for the test to compare with the real code. */
export function finalPointers(): Record<string, string> {
  const last = recordForest().at(-1)!.frame;
  const hidden = new Set(last.hidden);
  const shown: Record<string, string> = Object.fromEntries(NODES.map((id) => [id, id]));
  for (const edge of last.edges) if (!hidden.has(edge.id)) shown[edge.from] = edge.to;
  return shown;
}

/* ────────────────────────────── Kruskal ────────────────────────────── */

/**
 * A small network: six towns and the cost of laying a cable along each road. Kruskal's algorithm connects every
 * town for the lowest total cost.
 */
export const NETWORK = defineGraph(
  [
    { id: "a", label: "A", x: 10, y: 50 },
    { id: "b", label: "B", x: 35, y: 14 },
    { id: "c", label: "C", x: 35, y: 86 },
    { id: "d", label: "D", x: 65, y: 14 },
    { id: "f", label: "F", x: 65, y: 86 },
    { id: "e", label: "E", x: 90, y: 50 },
  ],
  [
    { from: "a", to: "b", weight: 4 },
    { from: "a", to: "c", weight: 3 },
    { from: "b", to: "c", weight: 5 },
    { from: "b", to: "d", weight: 7 },
    { from: "c", to: "d", weight: 8 },
    { from: "c", to: "f", weight: 2 },
    { from: "d", to: "f", weight: 1 },
    { from: "d", to: "e", weight: 6 },
    { from: "f", to: "e", weight: 9 },
  ],
);

const townLabel = (id: string) => NETWORK.nodes.find((node) => node.id === id)!.label;

/**
 * Kruskal's algorithm on NETWORK, recorded with the lesson's own UnionFind. Each badge is the node's group: the
 * label of its root, what find returns. Equal badges mean "already connected".
 *
 * Colors: focus = the edge being tried and its ends, change = an edge just taken, settled = in the tree,
 * dim = skipped because it would close a loop.
 */
export function recordKruskal(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const groups = new UnionFind();
  for (const node of NETWORK.nodes) groups.add(node.id);
  const taken: string[] = [];
  const skipped: string[] = [];
  const joined: string[] = [];

  const frame = (): GraphFrame => {
    const edgeMarks: Record<string, VizMark> = {};
    for (const key of taken) edgeMarks[key] = "settled";
    for (const key of skipped) edgeMarks[key] = "dim";
    const marks: Record<string, VizMark> = {};
    for (const id of joined) marks[id] = "settled";
    // Read the group of each node without changing the structure: walk the pointers, do not compress.
    const rootOf = (id: string): string => {
      let root = id;
      while (groups.parent.get(root) !== root) root = groups.parent.get(root)!;
      return root;
    };
    const badges = Object.fromEntries(NETWORK.nodes.map((node) => [node.id, townLabel(rootOf(node.id))]));
    return graphFrame({ marks, edgeMarks, badges, visited: [...joined] });
  };

  rec.step(
    frame(),
    "Connect all six towns with cable for the lowest total cost. Every town starts as its own group, so each badge shows its own name: the group's root.",
    KRUSKAL_LINES.setup,
  );

  const sorted = NETWORK.edges.map((edge) => ({ ...edge, weight: edge.weight! })).sort((x, y) => x.weight - y.weight);
  rec.step(frame(), `Sort the roads by cost: ${sorted.map((edge) => edge.weight).join(", ")}. Kruskal's algorithm tries them cheapest first and never looks back.`, KRUSKAL_LINES.sort);

  let total = 0;
  for (const edge of sorted) {
    const key = edgeKey(edge.from, edge.to);
    const [from, to] = [townLabel(edge.from), townLabel(edge.to)];
    const before = frame();
    const [groupFrom, groupTo] = [before.badges[edge.from], before.badges[edge.to]];
    if (groups.union(edge.from, edge.to)) {
      taken.push(key);
      total += edge.weight;
      for (const id of [edge.from, edge.to]) if (!joined.includes(id)) joined.push(id);
      const after = frame();
      after.edgeMarks[key] = "change";
      after.marks[edge.from] = "change";
      after.marks[edge.to] = "change";
      rec.step(
        after,
        `Road ${from}–${to} costs ${edge.weight}. ${from} is in group ${groupFrom} and ${to} in group ${groupTo}: different groups, so the road joins them without a loop. union merges the groups and the road is taken.`,
        KRUSKAL_LINES.take,
      );
    } else {
      skipped.push(key);
      const after = frame();
      after.edgeMarks[key] = "focus";
      after.marks[edge.from] = "focus";
      after.marks[edge.to] = "focus";
      rec.step(
        after,
        `Road ${from}–${to} costs ${edge.weight}, but both towns are already in group ${groupFrom}: they are connected through cheaper roads. This road would close a loop, so union returns false and it is skipped.`,
        KRUSKAL_LINES.skip,
      );
    }
    if (taken.length === NETWORK.nodes.length - 1) {
      const last = frame();
      for (const other of NETWORK.edges) {
        const otherKey = edgeKey(other.from, other.to);
        if (!last.edgeMarks[otherKey]) last.edgeMarks[otherKey] = "dim";
      }
      rec.step(
        last,
        `Five roads for six towns: everything is one group, so the loop stops early. The roads that were never tried could only close loops. Total cost ${total}, the cheapest way to connect every town.`,
        [KRUSKAL_LINES.stop, KRUSKAL_LINES.done],
      );
      break;
    }
  }
  return rec.done();
}
