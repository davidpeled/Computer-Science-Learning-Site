import { and, iff, implies, not, or, show, type Formula } from "@cs/logic-shared";

/**
 * The three passes that turn any formula into CNF. Each returns an equivalent formula; the lesson's test checks
 * that with a truth table on every example.
 */

/** Pass 1: write → and ↔ with ¬, ∧ and ∨ only. p → q becomes ¬p ∨ q; p ↔ q becomes (¬p ∨ q) ∧ (p ∨ ¬q). */
export function eliminate(f: Formula): Formula {
  switch (f.kind) {
    case "var":
    case "const":
      return f;
    case "not":
      return not(eliminate(f.arg));
    case "bin": {
      const left = eliminate(f.left);
      const right = eliminate(f.right);
      if (f.op === "implies") return or(not(left), right);
      if (f.op === "iff") return and(or(not(left), right), or(left, not(right)));
      return { ...f, left, right };
    }
  }
}

/** Pass 2: push every ¬ down to a variable (negation normal form), with De Morgan's laws and ¬¬p = p. Expects no → or ↔. */
export function pushNegations(f: Formula): Formula {
  if (f.kind === "bin") return { ...f, left: pushNegations(f.left), right: pushNegations(f.right) };
  if (f.kind !== "not") return f;
  const inner = f.arg;
  if (inner.kind === "var") return f;
  if (inner.kind === "const") return { kind: "const", value: !inner.value };
  if (inner.kind === "not") return pushNegations(inner.arg);
  if (inner.op === "and") return or(pushNegations(not(inner.left)), pushNegations(not(inner.right)));
  if (inner.op === "or") return and(pushNegations(not(inner.left)), pushNegations(not(inner.right)));
  throw new Error(`Eliminate ${show(inner)} before pushing negations.`);
}

/** Pass 3: distribute ∨ over ∧ until no ∧ sits under an ∨. Expects negation normal form. */
export function distribute(f: Formula): Formula {
  if (f.kind !== "bin") return f;
  const left = distribute(f.left);
  const right = distribute(f.right);
  if (f.op === "and") return and(left, right);
  if (f.op !== "or") throw new Error("Eliminate → and ↔ first.");
  if (left.kind === "bin" && left.op === "and") return and(distribute(or(left.left, right)), distribute(or(left.right, right)));
  if (right.kind === "bin" && right.op === "and") return and(distribute(or(left, right.left)), distribute(or(left, right.right)));
  return or(left, right);
}

export interface Pass {
  name: string;
  rule: string;
  formula: Formula;
}

/** Every pass on `f`, the input first. A pass that changes nothing is still listed, so the reader sees it was checked. */
export function toCnfPasses(f: Formula): Pass[] {
  const a = eliminate(f);
  const b = pushNegations(a);
  const c = distribute(b);
  return [
    { name: "Start", rule: "The formula as written", formula: f },
    { name: "1. Remove → and ↔", rule: "p → q ≡ ¬p ∨ q", formula: a },
    { name: "2. Push ¬ inward", rule: "De Morgan, and ¬¬p ≡ p", formula: b },
    { name: "3. Distribute ∨ over ∧", rule: "p ∨ (q ∧ r) ≡ (p ∨ q) ∧ (p ∨ r)", formula: c },
  ];
}

/** True when the formula is an ∧ of ∨s of literals. */
export function isCnf(f: Formula): boolean {
  const literal = (g: Formula) => g.kind === "var" || (g.kind === "not" && g.arg.kind === "var");
  const clause = (g: Formula): boolean => literal(g) || (g.kind === "bin" && g.op === "or" && clause(g.left) && clause(g.right));
  return clause(f) || (f.kind === "bin" && f.op === "and" && isCnf(f.left) && isCnf(f.right));
}

/** The laws, as formula pairs, so the test can check every one with a truth table. */
const [p, q, r] = (["p", "q", "r"] as const).map((name) => ({ kind: "var", name }) as Formula) as [Formula, Formula, Formula];
export const LAWS: { name: string; left: Formula; right: Formula; use: string }[] = [
  { name: "Double negation", left: not(not(p)), right: p, use: "!!x is x" },
  { name: "De Morgan (and)", left: not(and(p, q)), right: or(not(p), not(q)), use: "!(a && b) is !a || !b" },
  { name: "De Morgan (or)", left: not(or(p, q)), right: and(not(p), not(q)), use: "!(a || b) is !a && !b" },
  { name: "Implication", left: implies(p, q), right: or(not(p), q), use: "How to write → in code" },
  { name: "Contrapositive", left: implies(p, q), right: implies(not(q), not(p)), use: "Prove p → q by showing ¬q → ¬p" },
  { name: "Biconditional", left: iff(p, q), right: and(implies(p, q), implies(q, p)), use: "Two implications, both ways" },
  { name: "Distribution (∧ over ∨)", left: and(p, or(q, r)), right: or(and(p, q), and(p, r)), use: "Factor a shared condition out" },
  { name: "Distribution (∨ over ∧)", left: or(p, and(q, r)), right: and(or(p, q), or(p, r)), use: "The step that makes CNF" },
  { name: "Absorption", left: or(p, and(p, q)), right: p, use: "a || (a && b) is just a" },
];
