/**
 * A small first-order language for this lesson: terms are variables or constants, formulas are atoms, ¬, → and
 * the quantifiers. ∃ only appears in the substitution example; the proof system uses ∀.
 */
export type Term = { kind: "var"; name: string } | { kind: "const"; name: string };

export type FoFormula =
  | { kind: "atom"; pred: string; args: Term[] }
  | { kind: "not"; arg: FoFormula }
  | { kind: "implies"; left: FoFormula; right: FoFormula }
  | { kind: "forall" | "exists"; variable: string; body: FoFormula };

export const tv = (name: string): Term => ({ kind: "var", name });
export const tc = (name: string): Term => ({ kind: "const", name });
export const atom = (pred: string, ...args: Term[]): FoFormula => ({ kind: "atom", pred, args });
export const fnot = (arg: FoFormula): FoFormula => ({ kind: "not", arg });
export const fimplies = (left: FoFormula, right: FoFormula): FoFormula => ({ kind: "implies", left, right });
export const forall = (variable: string, body: FoFormula): FoFormula => ({ kind: "forall", variable, body });
export const exists = (variable: string, body: FoFormula): FoFormula => ({ kind: "exists", variable, body });

/** The formula as text. `packed` writes a one-place atom as Px and leaves out spaces, for table cells. */
export function showFo(formula: FoFormula, packed = false): string {
  const gap = packed ? "" : " ";
  switch (formula.kind) {
    case "atom":
      return packed && formula.args.length === 1 ? `${formula.pred}${formula.args[0]!.name}` : `${formula.pred}(${formula.args.map((a) => a.name).join(",")})`;
    case "not":
      return `¬${showFo(formula.arg, packed)}`;
    case "implies": {
      // Every inner implication gets brackets, so ∀x (Px → Qx) → (Px → Qx) cannot be misread.
      const side = (part: FoFormula) => (part.kind === "implies" ? `(${showFo(part, packed)})` : showFo(part, packed));
      return `${side(formula.left)}${gap}→${gap}${side(formula.right)}`;
    }
    default: {
      const q = formula.kind === "forall" ? "∀" : "∃";
      const body = showFo(formula.body, packed);
      return formula.body.kind === "implies" ? `${q}${formula.variable}${packed ? "" : " "}(${body})` : `${q}${formula.variable}${gap}${body}`;
    }
  }
}

export const sameFo = (a: FoFormula, b: FoFormula) => showFo(a) === showFo(b);

/** The variables that occur free in a formula. */
export function freeVariables(formula: FoFormula): Set<string> {
  switch (formula.kind) {
    case "atom":
      return new Set(formula.args.filter((a) => a.kind === "var").map((a) => a.name));
    case "not":
      return freeVariables(formula.arg);
    case "implies":
      return new Set([...freeVariables(formula.left), ...freeVariables(formula.right)]);
    default: {
      const inner = freeVariables(formula.body);
      inner.delete(formula.variable);
      return inner;
    }
  }
}

/** φ[t/x], or null when t is not free for x in φ (a variable of t would be captured by a quantifier). */
export function substitute(formula: FoFormula, x: string, t: Term, bound: readonly string[] = []): FoFormula | null {
  switch (formula.kind) {
    case "atom": {
      const args: Term[] = [];
      for (const arg of formula.args) {
        if (arg.kind === "var" && arg.name === x) {
          if (t.kind === "var" && bound.includes(t.name)) return null;
          args.push(t);
        } else args.push(arg);
      }
      return { ...formula, args };
    }
    case "not": {
      const arg = substitute(formula.arg, x, t, bound);
      return arg && { kind: "not", arg };
    }
    case "implies": {
      const left = substitute(formula.left, x, t, bound);
      const right = left && substitute(formula.right, x, t, bound);
      return left && right && { kind: "implies", left, right };
    }
    default: {
      if (formula.variable === x) return formula;
      const body = substitute(formula.body, x, t, [...bound, formula.variable]);
      return body && { ...formula, body };
    }
  }
}

/* ───────────────────────────── The calculus ─────────────────────────── */

/**
 * The rules this lesson's proof uses, on top of the propositional ones (every instance of A1, A2 and A3 is still
 * an axiom, with first-order formulas for φ, ψ and χ):
 *  - A4: ∀x φ → φ[t/x], when t is free for x in φ;
 *  - A5: ∀x (φ → ψ) → (φ → ∀x ψ), when x is not free in φ (not needed below);
 *  - modus ponens; and
 *  - Gen: from φ, conclude ∀x φ, when x is not free in any hypothesis.
 */
export type FoJustification = { rule: "hyp" } | { rule: "A4"; term: Term } | { rule: "mp"; from: [number, number] } | { rule: "gen"; from: number };

export interface FoLine {
  formula: FoFormula;
  why: FoJustification;
}

export function foRuleText(why: FoJustification): string {
  if (why.rule === "hyp") return "Hyp";
  if (why.rule === "A4") return "A4";
  if (why.rule === "mp") return `MP ${why.from[0]},${why.from[1]}`;
  return `Gen ${why.from}`;
}

/** Null when line `index` is justified, or the reason it is not. */
export function checkFoLine(lines: readonly FoLine[], index: number, hypotheses: readonly FoFormula[]): string | null {
  const { formula, why } = lines[index]!;
  const earlier = (n: number) => n >= 1 && n <= index;
  switch (why.rule) {
    case "hyp":
      return hypotheses.some((h) => sameFo(h, formula)) ? null : "not a hypothesis";
    case "A4": {
      if (formula.kind !== "implies" || formula.left.kind !== "forall") return "A4 has the form ∀x φ → φ[t/x]";
      const instance = substitute(formula.left.body, formula.left.variable, why.term);
      if (!instance) return `${why.term.name} is not free for ${formula.left.variable}`;
      return sameFo(instance, formula.right) ? null : "the right side is not φ[t/x]";
    }
    case "mp": {
      const [a, b] = why.from;
      if (!earlier(a) || !earlier(b)) return "modus ponens can only use earlier lines";
      const rule = lines[b - 1]!.formula;
      return rule.kind === "implies" && sameFo(rule.left, lines[a - 1]!.formula) && sameFo(rule.right, formula) ? null : `lines ${a} and ${b} do not give it`;
    }
    case "gen": {
      if (!earlier(why.from)) return "Gen can only use an earlier line";
      if (formula.kind !== "forall" || !sameFo(formula.body, lines[why.from - 1]!.formula)) return `it is not ∀ of line ${why.from}`;
      const free = hypotheses.find((h) => freeVariables(h).has(formula.variable));
      return free ? `${formula.variable} is free in the hypothesis ${showFo(free)}` : null;
    }
  }
}
