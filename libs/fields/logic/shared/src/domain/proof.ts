import { implies, not, show, SYMBOL, v, type Formula } from "./formula";

/**
 * The propositional calculus as a Hilbert-style system: formulas use only ¬ and →, there are three axiom
 * schemas and one rule, modus ponens. One definition for every lesson of the field, so the proof a lesson
 * draws is the proof its checker accepts.
 *
 * A schema is a formula whose variables φ, ψ, χ stand for any formula. A formula is an instance of a schema
 * when replacing those letters (the same formula for every copy of a letter) gives it.
 */
export type AxiomName = "A1" | "A2" | "A3";

const [phi, psi, chi] = [v("φ"), v("ψ"), v("χ")];

export const AXIOMS: Record<AxiomName, Formula> = {
  A1: implies(phi, implies(psi, phi)),
  A2: implies(implies(phi, implies(psi, chi)), implies(implies(phi, psi), implies(phi, chi))),
  A3: implies(implies(not(phi), not(psi)), implies(psi, phi)),
};

/** What each axiom says, for captions and tables. */
export const AXIOM_MEANING: Record<AxiomName, string> = {
  A1: "a true statement follows from anything",
  A2: "implication distributes over implication",
  A3: "contraposition: if ¬φ gives ¬ψ, then ψ gives φ",
};

/** How a line of a proof is justified. Line numbers count from 1, as written on the page. */
export type Justification = { rule: "hyp" } | { rule: "axiom"; axiom: AxiomName } | { rule: "mp"; from: [number, number] };

export interface ProofLine {
  formula: Formula;
  why: Justification;
}

export const sameFormula = (a: Formula, b: Formula): boolean => show(a) === show(b);

/**
 * The formula with every inner binary part in brackets, even where → would allow leaving them out. Proofs nest
 * implications deeply, and (p → (q → p)) is much easier to check by eye than p → q → p.
 */
export function showProof(formula: Formula, compact = false): string {
  const gap = compact ? "" : " ";
  const part = (f: Formula) => (f.kind === "bin" ? `(${showProof(f, compact)})` : showProof(f, compact));
  switch (formula.kind) {
    case "bin":
      return `${part(formula.left)}${gap}${SYMBOL[formula.op]}${gap}${part(formula.right)}`;
    case "not":
      return `¬${part(formula.arg)}`;
    default:
      return show(formula, compact);
  }
}

/**
 * The letters of `schema` that make it `formula`, or null when `formula` is not an instance. Letters already in
 * `bound` must keep their formula.
 */
export function instanceOf(schema: Formula, formula: Formula, bound: Record<string, Formula> = {}): Record<string, Formula> | null {
  if (schema.kind === "var") {
    const known = bound[schema.name];
    if (known) return sameFormula(known, formula) ? bound : null;
    return { ...bound, [schema.name]: formula };
  }
  if (schema.kind === "not") return formula.kind === "not" ? instanceOf(schema.arg, formula.arg, bound) : null;
  if (schema.kind === "bin") {
    if (formula.kind !== "bin" || formula.op !== schema.op) return null;
    const left = instanceOf(schema.left, formula.left, bound);
    return left && instanceOf(schema.right, formula.right, left);
  }
  return formula.kind === "const" && formula.value === schema.value ? bound : null;
}

/** The justification in a few characters, for a table cell: "A1", "Hyp", "MP 1,2". */
export function ruleText(why: Justification): string {
  if (why.rule === "hyp") return "Hyp";
  if (why.rule === "axiom") return why.axiom;
  return `MP ${why.from[0]},${why.from[1]}`;
}

/**
 * Checks one line against the lines before it. Returns null when it is justified, or the reason it is not.
 * Modus ponens takes φ from line `from[0]` and φ → ψ from line `from[1]`, and gives ψ.
 */
export function checkLine(lines: readonly ProofLine[], index: number, hypotheses: readonly Formula[]): string | null {
  const { formula, why } = lines[index]!;
  if (why.rule === "hyp") return hypotheses.some((h) => sameFormula(h, formula)) ? null : `${showProof(formula)} is not a hypothesis`;
  if (why.rule === "axiom") return instanceOf(AXIOMS[why.axiom], formula) ? null : `${showProof(formula)} is not an instance of ${why.axiom}`;
  const [a, b] = why.from;
  if (a < 1 || b < 1 || a > index || b > index) return `modus ponens can only use earlier lines`;
  const premise = lines[a - 1]!.formula;
  const rule = lines[b - 1]!.formula;
  if (rule.kind !== "bin" || rule.op !== "implies") return `line ${b} is not an implication`;
  if (!sameFormula(rule.left, premise)) return `line ${b} does not start with line ${a}`;
  if (!sameFormula(rule.right, formula)) return `line ${b} does not end with ${showProof(formula)}`;
  return null;
}

/** The first line (from 1) that is not justified, or null when the whole proof checks. */
export function checkProof(lines: readonly ProofLine[], hypotheses: readonly Formula[] = []): { line: number; reason: string } | null {
  for (let index = 0; index < lines.length; index++) {
    const reason = checkLine(lines, index, hypotheses);
    if (reason) return { line: index + 1, reason };
  }
  return null;
}

const axiom = (name: AxiomName, formula: Formula): ProofLine => ({ formula, why: { rule: "axiom", axiom: name } });
const mp = (formula: Formula, from: [number, number]): ProofLine => ({ formula, why: { rule: "mp", from } });

/** The classic five-line proof of φ → φ, for any formula φ. */
export function selfImplication(a: Formula): ProofLine[] {
  const aa = implies(a, a);
  return [
    axiom("A1", implies(a, implies(aa, a))),
    axiom("A2", implies(implies(a, implies(aa, a)), implies(implies(a, aa), aa))),
    mp(implies(implies(a, aa), aa), [1, 2]),
    axiom("A1", implies(a, aa)),
    mp(aa, [4, 3]),
  ];
}

/** What the deduction theorem did with one line of the old proof: the new lines it wrote for it. */
export interface DeductionStep {
  line: number;
  /** "hyp" (A1 and modus ponens), "self" (the proof of a → a), or "mp" (A2 and modus ponens twice). */
  kind: "hyp" | "self" | "mp";
  added: ProofLine[];
}

/**
 * The deduction theorem as a program: from a proof of `lines` from the hypotheses plus `a`, a proof of
 * a → (each line) from the hypotheses alone. Line by line:
 *  - a hypothesis or an axiom φ: write φ, then φ → (a → φ) by A1, then a → φ by modus ponens;
 *  - the line a itself: write the five-line proof of a → a;
 *  - ψ by modus ponens from φ and φ → ψ: a → φ and a → (φ → ψ) are already written, so A2 and modus ponens
 *    twice give a → ψ.
 */
export function deduction(lines: readonly ProofLine[], a: Formula): { proof: ProofLine[]; steps: DeductionStep[] } {
  const proof: ProofLine[] = [];
  const steps: DeductionStep[] = [];
  /** Where a → (old line k) sits in the new proof, from 1. */
  const at: number[] = [];
  const push = (line: ProofLine) => proof.push(line);

  for (const [index, line] of lines.entries()) {
    const start = proof.length;
    const phiLine = line.formula;
    let kind: DeductionStep["kind"];
    if (line.why.rule !== "mp" && sameFormula(phiLine, a)) {
      kind = "self";
      for (const old of selfImplication(a)) {
        const shift = (n: number) => n + start;
        push(old.why.rule === "mp" ? mp(old.formula, [shift(old.why.from[0]), shift(old.why.from[1])]) : old);
      }
    } else if (line.why.rule !== "mp") {
      kind = "hyp";
      push(line);
      push(axiom("A1", implies(phiLine, implies(a, phiLine))));
      push(mp(implies(a, phiLine), [start + 1, start + 2]));
    } else {
      kind = "mp";
      const [p, r] = line.why.from;
      const premise = lines[p - 1]!.formula;
      const a2 = implies(implies(a, implies(premise, phiLine)), implies(implies(a, premise), implies(a, phiLine)));
      push(axiom("A2", a2));
      push(mp(implies(implies(a, premise), implies(a, phiLine)), [at[r - 1]!, start + 1]));
      push(mp(implies(a, phiLine), [at[p - 1]!, start + 2]));
    }
    at[index] = proof.length;
    steps.push({ line: index + 1, kind, added: proof.slice(start) });
  }
  return { proof, steps };
}

/**
 * A line's formula in at most `max` characters, packed, for a table: when it is longer, earlier lines inside it
 * are written as their number in brackets, the longest first, so "(1) → (…)" reads "line 1 implies …".
 */
export function proofLineText(lines: readonly ProofLine[], index: number, max: number): string {
  let text = showProof(lines[index]!.formula, true);
  const earlier = lines
    .slice(0, index)
    .map((line, i) => ({ text: showProof(line.formula, true), n: i + 1 }))
    .filter((line) => line.text.length > 3)
    .sort((a, b) => b.text.length - a.text.length);
  for (const line of earlier) {
    if (text.length <= max) break;
    const bracketed = `(${line.text})`;
    text = text.includes(bracketed) ? text.split(bracketed).join(`(${line.n})`) : text;
  }
  if (text.length > max) throw new Error(`Line ${index + 1} does not fit in ${max} characters: ${text}`);
  return text;
}
