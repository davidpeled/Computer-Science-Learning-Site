import { describe, expect, it } from "vitest";
import { checkTruthTableFrame, equivalent, parseFormula, show } from "@cs/logic-shared";
import { DE_MORGAN, READ_OFF, REWRITE, SUGGESTIONS } from "./lesson-data";
import { distribute, eliminate, isCnf, LAWS, pushNegations, toCnfPasses } from "./normal";
import { comparison, firstDifference, readOff, readOffShape, recordEquivalence, recordReadOff } from "./timeline";

const EXAMPLES = [REWRITE, READ_OFF, DE_MORGAN.left, ...SUGGESTIONS.flat().map((text) => parseFormula(text)), parseFormula("(p ↔ q) ∨ ¬(r → p)"), parseFormula("¬(p ∨ (q ∧ ¬r))")];

describe("the laws", () => {
  it("are all equivalences", () => {
    for (const law of LAWS) expect(equivalent(law.left, law.right), law.name).toBe(true);
  });
});

describe("the CNF passes", () => {
  it("keep the meaning and end in CNF", () => {
    for (const formula of EXAMPLES) {
      const passes = toCnfPasses(formula);
      for (const pass of passes) expect(equivalent(pass.formula, formula), `${pass.name}: ${show(formula)}`).toBe(true);
      expect(isCnf(passes.at(-1)!.formula), show(formula)).toBe(true);
    }
  });

  it("rewrite the lesson's example the way the table says", () => {
    expect(toCnfPasses(REWRITE).map((pass) => show(pass.formula))).toEqual(["¬(p ∧ q) → r", "¬¬(p ∧ q) ∨ r", "(p ∧ q) ∨ r", "(p ∨ r) ∧ (q ∨ r)"]);
    expect(show(distribute(pushNegations(eliminate(parseFormula("p ↔ q")))))).toBe("(¬p ∨ q) ∧ (p ∨ ¬q)");
  });
});

describe("the equivalence player", () => {
  it("fits the table and checks every row of De Morgan's law", () => {
    const { shape } = comparison(DE_MORGAN.left, DE_MORGAN.right);
    const timeline = recordEquivalence(DE_MORGAN.left, DE_MORGAN.right);
    expect(shape.columns.map((column) => column.label)).toEqual(["p", "q", "p ∧ q", "¬(p ∧ q)", "¬p", "¬q", "¬p ∨ ¬q"]);
    for (const step of timeline) checkTruthTableFrame(shape, step.frame);
    expect(timeline).toHaveLength(6);
    expect(timeline.at(-1)!.frame.verdict?.holds).toBe(true);
  });

  it("stops at the first counterexample", () => {
    for (const [a, b] of SUGGESTIONS) {
      const left = parseFormula(a);
      const right = parseFormula(b);
      const { shape } = comparison(left, right);
      const timeline = recordEquivalence(left, right);
      for (const step of timeline) {
        checkTruthTableFrame(shape, step.frame);
        expect(step.caption).not.toMatch(/undefined|NaN/);
      }
      const verdict = timeline.at(-1)!.frame.verdict!;
      expect(verdict.holds).toBe(equivalent(left, right));
      if (!verdict.holds) expect(verdict.text).toContain(`row ${firstDifference(left, right) + 1}`);
    }
  });
});

describe("reading normal forms off a table", () => {
  it("gives a DNF and a CNF that are equivalent to the formula", () => {
    for (const formula of EXAMPLES.slice(0, 6)) {
      const { dnf, cnf } = readOff(formula);
      expect(equivalent(parseFormula(dnf), formula), dnf).toBe(true);
      expect(equivalent(parseFormula(cnf), formula), cnf).toBe(true);
      const shape = readOffShape(formula);
      for (const step of recordReadOff(formula)) checkTruthTableFrame(shape, step.frame);
    }
    expect(readOff(READ_OFF).cnf).toBe("(p ∨ ¬q ∨ r) ∧ (¬p ∨ q ∨ r) ∧ (¬p ∨ q ∨ ¬r) ∧ (¬p ∨ ¬q ∨ r)");
  });
});
