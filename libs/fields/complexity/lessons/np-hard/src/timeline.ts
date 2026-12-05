import { createRecorder, defineGraph, edgeKey, graphFrame, type GraphFrame, type Timeline, type VizMark } from "@cs/visualization";
import { PROBLEMS, defineClassMap, lineOf, recordClassMap, type ClassMapFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  cost: lineOf(SOURCE, "? 1 : 2"),
  budget: lineOf(SOURCE, "const budget"),
  result: lineOf(SOURCE, "return { towns, cost, budget }"),
} as const;

export const TOWNS = ["a", "b", "c", "d", "e"];

/** The roads of g, the graph we ask about. */
export const G_ROADS = new Set(["a-b", "b-c", "c-d", "d-e", "e-a", "a-c"]);

const SPOTS: Record<string, { x: number; y: number }> = {
  a: { x: 50, y: 14 },
  b: { x: 88, y: 42 },
  c: { x: 74, y: 86 },
  d: { x: 26, y: 86 },
  e: { x: 12, y: 42 },
};

/** Runs the same reduction as SOURCE. */
export function hamCycleToTsp(towns: string[], g: Set<string>) {
  const cost = (a: string, b: string) => (g.has(`${a}-${b}`) || g.has(`${b}-${a}`) ? 1 : 2);
  return { towns, cost, budget: towns.length };
}

export const TSP = hamCycleToTsp(TOWNS, G_ROADS);

const pairs = TOWNS.flatMap((a, i) => TOWNS.slice(i + 1).map((b) => [a, b] as const));

/** Every pair of towns, priced by the reduction. */
export const COMPLETE = defineGraph(
  TOWNS.map((id) => ({ id, label: id.toUpperCase(), ...SPOTS[id]! })),
  pairs.map(([from, to]) => ({ from, to, weight: TSP.cost(from, to) })),
);

/** The cheapest round trip, by trying every order (fine for 5 towns). */
export function cheapestTour(): { order: string[]; cost: number } {
  let best = { order: [] as string[], cost: Infinity };
  const go = (order: string[]) => {
    if (order.length === TOWNS.length) {
      const cost = order.reduce((sum, town, i) => sum + TSP.cost(town, order[(i + 1) % order.length]!), 0);
      if (cost < best.cost) best = { order, cost };
      return;
    }
    for (const town of TOWNS) if (!order.includes(town)) go([...order, town]);
  };
  go(["a"]);
  return best;
}

const key = (a: string, b: string) => (COMPLETE.edges.some((e) => e.from === a && e.to === b) ? edgeKey(a, b) : edgeKey(b, a));

/**
 * Marks: "focus" = g's roads (price 1), "dim" = the pairs that were not roads (price 2), "settled" = the tour.
 */
export function recordReduction(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const frame = graphFrame();
  const gKeys = Object.fromEntries(COMPLETE.edges.filter((e) => e.weight === 1).map((e) => [edgeKey(e.from, e.to), "focus" as VizMark]));
  const others = Object.fromEntries(COMPLETE.edges.filter((e) => e.weight === 2).map((e) => [edgeKey(e.from, e.to), "dim" as VizMark]));

  frame.edgeMarks = { ...gKeys, ...others };
  rec.step(frame, "Start from a Hamiltonian cycle question: in the graph g (its 6 roads in amber), is there a round trip that visits every town exactly once?", LINES.cost);
  frame.edgeMarks = { ...gKeys, ...Object.fromEntries(Object.keys(others).map((k) => [k, "change" as VizMark])) };
  rec.step(frame, "Make it a traveling-salesperson map: every pair of towns gets a price. A road of g costs 1; any other pair costs 2.", LINES.cost);
  frame.edgeMarks = { ...gKeys, ...others };
  rec.step(frame, `Set the budget to ${TSP.budget}, one per town. A round trip has ${TOWNS.length} legs, so it fits the budget only if every leg costs 1: only if it uses g's roads alone.`, LINES.budget);

  const tour = cheapestTour();
  const tourKeys = tour.order.map((town, i) => key(town, tour.order[(i + 1) % tour.order.length]!));
  frame.edgeMarks = { ...others, ...Object.fromEntries(tourKeys.map((k) => [k, "settled" as VizMark])) };
  frame.marks = Object.fromEntries(TOWNS.map((id) => [id, "settled" as VizMark]));
  frame.visited = tour.order;
  rec.step(
    frame,
    `A TSP solver finds the trip ${tour.order.map((t) => t.toUpperCase()).join(" → ")} → A for ${tour.cost}, within the budget. So g has a Hamiltonian cycle: the same trip.`,
    LINES.result,
  );
  rec.step(frame, "The translation took polynomial time, so TSP is at least as hard as Hamiltonian cycle, which is NP-complete. TSP is NP-hard.", LINES.result);
  return rec.done();
}

const { sat, hamCycle, tsp, qbf, chess, halting } = PROBLEMS;
export const MAP = defineClassMap([sat, hamCycle, tsp, qbf, chess, halting]);

export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, ["expspace", "exptime", "pspace", "np", "conp", "p", "npc", "sat", "hamCycle"], [
    {
      show: ["tsp"],
      marks: { npc: "accent", tsp: "change", hamCycle: "settled" },
      arrows: [{ from: "hamCycle", to: "tsp", mark: "change" }],
      caption: "Hamiltonian cycle reduces to TSP (just watched). The decision version of TSP is also in NP, so it is NP-complete.",
    },
    {
      show: ["nphard"],
      marks: { nphard: "accent", npc: "focus" },
      caption: "NP-hard means at least as hard as everything in NP, and nothing more: the problem does not have to be in NP. NP-complete is the part of NP-hard that lies inside NP.",
    },
    {
      show: ["qbf", "chess"],
      marks: { nphard: "accent", qbf: "change", chess: "change", sat: "settled" },
      arrows: [
        { from: "sat", to: "qbf", mark: "change" },
        { from: "sat", to: "chess", mark: "change" },
      ],
      caption: "Harder problems are NP-hard too. A SAT question is a QBF question with only 'there exists' in front. Winning positions in n × n chess can encode it too.",
    },
    {
      show: ["halting"],
      marks: { nphard: "accent", halting: "change", sat: "settled" },
      arrows: [{ from: "sat", to: "halting", mark: "change" }],
      caption: "Even the halting problem is NP-hard: write a program that tries every setting of a formula and stops only if one works. It halts exactly when the formula is satisfiable.",
    },
    {
      marks: { nphard: "accent", tsp: "focus" },
      caption: "Optimization versions are NP-hard as well: 'find the cheapest tour' answers 'is there one under k?' for free. Its answer is a tour, not yes/no, so it is not in NP at all.",
    },
  ]);
}
