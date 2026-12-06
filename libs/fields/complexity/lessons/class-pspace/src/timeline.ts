import { createRecorder, defineGraph, edgeKey, graphFrame, type GraphFrame, type Timeline, type VizMark } from "@cs/visualization";
import { PROBLEMS, defineClassMap, lineOf, recordClassMap, type ClassMapFrame } from "@cs/complexity-shared";
import { SOURCE } from "./source";

export const LINES = {
  leaf: lineOf(SOURCE, "return formula(values);"),
  exists: lineOf(SOURCE, "no() || yes()"),
  forall: lineOf(SOURCE, "no() && yes()"),
} as const;

export const QUANTIFIERS = ["exists", "forall"] as const;
export const FORMULA_TEXT = "∃x ∀y: (x ∨ y) ∧ (x ∨ ¬y)";
export const formula = ([x, y]: boolean[]) => (x! || y!) && (x! || !y!);

/** Node ids are the choices made so far: "" is the root, "0" is x = false, "01" is x = false, y = true. */
const id = (values: boolean[]) => "n" + values.map((v) => (v ? "1" : "0")).join("");

export const TREE = defineGraph(
  [
    { id: "n", label: "∃x", x: 50, y: 14 },
    { id: "n0", label: "∀y", x: 27, y: 48 },
    { id: "n1", label: "∀y", x: 73, y: 48 },
    { id: "n00", label: "00", x: 14, y: 84 },
    { id: "n01", label: "01", x: 40, y: 84 },
    { id: "n10", label: "10", x: 60, y: 84 },
    { id: "n11", label: "11", x: 86, y: 84 },
  ],
  [
    { from: "n", to: "n0" },
    { from: "n", to: "n1" },
    { from: "n0", to: "n00" },
    { from: "n0", to: "n01" },
    { from: "n1", to: "n10" },
    { from: "n1", to: "n11" },
  ],
);

export type Event = { kind: "enter"; values: boolean[] } | { kind: "leave"; values: boolean[]; result: boolean };

/** Runs the same recursion as SOURCE and logs every call entered and left, in order. */
export function evaluate(values: boolean[] = [], log: Event[] = []): boolean {
  log.push({ kind: "enter", values });
  const i = values.length;
  let result: boolean;
  if (i === QUANTIFIERS.length) result = formula(values);
  else {
    const no = () => evaluate([...values, false], log);
    const yes = () => evaluate([...values, true], log);
    result = QUANTIFIERS[i] === "exists" ? no() || yes() : no() && yes();
  }
  log.push({ kind: "leave", values, result });
  return result;
}

const name = (values: boolean[]) => (values.length === 0 ? "the root" : values.map((v, k) => `${k === 0 ? "x" : "y"} = ${v ? 1 : 0}`).join(", "));

/**
 * One step per call finished. Marks: "focus" = the path in memory, "settled" = true, "change" = false,
 * "dim" = finished and forgotten. The strip shows what is in memory: the current path.
 */
export function recordEvaluation(): Timeline<GraphFrame> {
  const rec = createRecorder<GraphFrame>();
  const frame = graphFrame();
  rec.step(frame, `Is ${FORMULA_TEXT} true? The tree has a level per variable: ∃ needs one branch to be true, ∀ needs both. It has 2ⁿ leaves, but memory only ever holds one path.`, LINES.exists);

  const log: Event[] = [];
  const answer = evaluate([], log);
  const results: Record<string, boolean> = {};
  let path: string[] = [];
  for (const event of log) {
    const node = id(event.values);
    if (event.kind === "enter") {
      path = [...path, node];
      continue;
    }
    results[node] = event.result;
    frame.visited = path;
    frame.marks = {
      ...Object.fromEntries(Object.keys(results).map((k) => [k, "dim" as VizMark])),
      ...Object.fromEntries(path.map((k) => [k, "focus" as VizMark])),
      [node]: event.result ? "settled" : "change",
    };
    frame.badges = { ...frame.badges, [node]: event.result ? "true" : "false" };
    frame.edgeMarks = Object.fromEntries(path.slice(1).map((k, j) => [edgeKey(path[j]!, k), "focus" as VizMark]));
    const leaf = event.values.length === QUANTIFIERS.length;
    const caption = leaf
      ? `Leaf ${name(event.values)}: the formula is ${event.result}. Memory holds just this path, ${path.length} nodes.`
      : event.values.length === 0
        ? `x = 1 works for every y, so ∃x is true. ${answer ? "The formula is true" : "The formula is false"}, and memory never held more than ${QUANTIFIERS.length + 1} nodes.`
        : event.result
          ? `∀y under ${name(event.values)}: both branches are true, so it is true.`
          : `∀y under ${name(event.values)}: one branch is false, so it is false without trying the other. Forget this subtree.`;
    rec.step(frame, caption, leaf ? LINES.leaf : event.values.length === 0 ? LINES.exists : LINES.forall);
    path = path.slice(0, -1);
  }
  return rec.done();
}

const { sat, qbf, geography, chess, primes } = PROBLEMS;
export const MAP = defineClassMap([primes, sat, qbf, geography, chess]);

export function recordMap(): Timeline<ClassMapFrame> {
  return recordClassMap(MAP, ["expspace", "exptime", "np", "conp", "npc", "p", "nl", "l", "primes", "sat", "chess"], [
    {
      show: ["pspace", "qbf"],
      marks: { pspace: "accent", qbf: "change" },
      caption: "PSPACE: problems a program answers with n^k memory, taking as long as it needs. QBF, the formulas you just watched, is PSPACE-complete.",
    },
    {
      show: ["geography"],
      marks: { pspace: "accent", geography: "change", qbf: "settled" },
      arrows: [{ from: "qbf", to: "geography", mark: "change" }],
      caption: "∃ and ∀ are two players taking turns: 'I have a move such that for every reply...'. So games that end within polynomially many moves, like generalized geography, are PSPACE-complete too.",
    },
    {
      marks: { pspace: "accent", np: "focus", conp: "focus", sat: "focus" },
      arrows: [{ from: "sat", to: "qbf", mark: "focus" }],
      caption: "NP and co-NP are inside: SAT is QBF with only ∃, and TAUT is QBF with only ∀. One search tree, a polynomial-size path at a time.",
    },
    {
      marks: { pspace: "accent", exptime: "focus", chess: "focus" },
      caption: "PSPACE ⊆ EXPTIME, since n^k memory has only 2^(n^k) possible contents. Whether P = PSPACE, or PSPACE = EXPTIME, is open; at least one of the two is false.",
    },
  ]);
}
