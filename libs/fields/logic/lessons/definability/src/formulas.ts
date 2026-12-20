import { EDGES, VERTICES, type Vertex } from "./lesson-data";

/** A first-order formula over the edge relation E and equality, small enough to evaluate by brute force. */
export type Fo =
  | { kind: "E"; a: string; b: string }
  | { kind: "eq"; a: string; b: string }
  | { kind: "not"; arg: Fo }
  | { kind: "and" | "implies"; left: Fo; right: Fo }
  | { kind: "exists" | "forall"; variable: string; body: Fo };

const E = (a: string, b: string): Fo => ({ kind: "E", a, b });
const eq = (a: string, b: string): Fo => ({ kind: "eq", a, b });
const not = (arg: Fo): Fo => ({ kind: "not", arg });
const and = (left: Fo, right: Fo): Fo => ({ kind: "and", left, right });
const implies = (left: Fo, right: Fo): Fo => ({ kind: "implies", left, right });
const exists = (variable: string, body: Fo): Fo => ({ kind: "exists", variable, body });
const forall = (variable: string, body: Fo): Fo => ({ kind: "forall", variable, body });

const adjacent = (u: string, v: string) => EDGES.some(([a, b]) => (a === u && b === v) || (a === v && b === u));

/** Truth in the path, under an assignment of the free variables. */
export function holds(formula: Fo, env: Record<string, Vertex>): boolean {
  switch (formula.kind) {
    case "E":
      return adjacent(env[formula.a]!, env[formula.b]!);
    case "eq":
      return env[formula.a] === env[formula.b];
    case "not":
      return !holds(formula.arg, env);
    case "and":
      return holds(formula.left, env) && holds(formula.right, env);
    case "implies":
      return !holds(formula.left, env) || holds(formula.right, env);
    case "exists":
      return VERTICES.some((v) => holds(formula.body, { ...env, [formula.variable]: v }));
    case "forall":
      return VERTICES.every((v) => holds(formula.body, { ...env, [formula.variable]: v }));
  }
}

/** End(v): v has exactly one neighbour. `v` names the free variable. */
export const end = (v: string): Fo => exists("y", and(E(v, "y"), forall("z", implies(E(v, "z"), eq("z", "y")))));
/** Near(x): x is next to an end. */
export const near = (v: string): Fo => exists("w", and(E(v, "w"), end("w")));
/** Mid(x): neither an end nor next to one. */
export const mid = (v: string): Fo => and(not(end(v)), not(near(v)));

/** The formulas the lesson tabulates, with their text. */
export const DEFINITIONS: { id: string; label: string; text: string; formula: Fo }[] = [
  { id: "end", label: "End(x)", text: "∃y (E(x, y) ∧ ∀z (E(x, z) → z = y)), “x has exactly one neighbour”", formula: end("x") },
  { id: "near", label: "Near(x)", text: "∃w (E(x, w) ∧ End(w)), “x is next to an end”", formula: near("x") },
  { id: "mid", label: "Mid(x)", text: "¬End(x) ∧ ¬Near(x), “x is neither”", formula: mid("x") },
];

/** The set a formula with free variable x defines. */
export const definedSet = (formula: Fo): Vertex[] => VERTICES.filter((x) => holds(formula, { x }));
