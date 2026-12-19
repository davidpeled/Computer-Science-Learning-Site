import { describe, expect, it } from "vitest";
import { assignments, classify, equivalent, evaluate, FormulaError, parseFormula, show, subformulas, variablesOf } from "./formula";
import { clauseHolds, clausesToFormula, parseClause, showClause, showClauses } from "./clauses";
import { checkTruthTableFrame, defineTruthTable, formulaColumns, fullTruthTable, truthTableFrame } from "./truth-table-frame";

describe("parseFormula", () => {
  it("binds ¬ tightest, then ∧, ∨, → and ↔", () => {
    expect(show(parseFormula("¬p ∧ q ∨ r → s ↔ t"))).toBe("((((¬p ∧ q) ∨ r) → s) ↔ t)".slice(1, -1));
  });

  it("groups → to the right and ∧ to the left", () => {
    expect(show(parseFormula("p -> q -> r"))).toBe("p → q → r");
    expect(show(parseFormula("(p -> q) -> r"))).toBe("(p → q) → r");
    expect(show(parseFormula("p & q & r"))).toBe("p ∧ q ∧ r");
  });

  it("reads ASCII and words", () => {
    expect(show(parseFormula("!(p && q) <-> (not p or ~q)"))).toBe("¬(p ∧ q) ↔ (¬p ∨ ¬q)");
  });

  it("explains broken input", () => {
    expect(() => parseFormula("(p ∧ q")).toThrow(FormulaError);
    expect(() => parseFormula("p q")).toThrow(/no connective/);
    expect(() => parseFormula("∧ p")).toThrow(/on its left/);
    expect(() => parseFormula("p ∧")).toThrow(/too early/);
    expect(() => parseFormula("p $ q")).toThrow(/not part of a formula/);
    expect(() => parseFormula("")).toThrow(/Type a formula/);
  });
});

describe("evaluation", () => {
  it("follows the connectives' truth tables", () => {
    const rows = assignments(["p", "q"]).map((env) => evaluate(parseFormula("p → q"), env));
    expect(rows).toEqual([true, true, false, true]);
    expect(assignments(["p", "q"])[1]).toEqual({ p: false, q: true });
  });

  it("classifies and compares formulas", () => {
    expect(classify(parseFormula("p ∨ ¬p"))).toBe("tautology");
    expect(classify(parseFormula("p ∧ ¬p"))).toBe("contradiction");
    expect(classify(parseFormula("p → q"))).toBe("contingent");
    expect(equivalent(parseFormula("¬(p ∧ q)"), parseFormula("¬p ∨ ¬q"))).toBe(true);
    expect(equivalent(parseFormula("p → q"), parseFormula("q → p"))).toBe(false);
  });

  it("lists variables and parts in table order", () => {
    const formula = parseFormula("(p → q) ∧ p → q");
    expect(variablesOf(formula)).toEqual(["p", "q"]);
    expect(subformulas(formula).map((part) => show(part))).toEqual(["p → q", "(p → q) ∧ p", "((p → q) ∧ p) → q"]);
  });
});

describe("clauses", () => {
  it("round-trips and evaluates", () => {
    const clause = parseClause("p ∨ ¬q");
    expect(showClause(clause)).toBe("p ∨ ¬q");
    expect(showClause([])).toBe("□");
    expect(clauseHolds(clause, { p: false, q: false })).toBe(true);
    expect(showClauses([clause, parseClause("r")])).toBe("(p ∨ ¬q) ∧ r");
    expect(show(clausesToFormula([clause, parseClause("r")]))).toBe("(p ∨ ¬q) ∧ r");
  });
});

describe("truth tables", () => {
  it("fill every row of a formula, whole formula last", () => {
    const { shape, values } = fullTruthTable(parseFormula("p → q"));
    expect(shape.columns.map((column) => column.label)).toEqual(["p", "q", "p → q"]);
    expect(values.map((row) => row[2])).toEqual([true, true, false, true]);
    checkTruthTableFrame(shape, truthTableFrame(shape, { values }));
  });

  it("keep the outermost parts when a formula has too many", () => {
    const columns = formulaColumns(parseFormula("¬a ∧ ¬b ∧ ¬c ∧ ¬d"));
    expect(columns).toHaveLength(8);
    expect(columns.at(-1)!.label).toBe("¬a ∧ ¬b ∧ ¬c ∧ ¬d");
  });

  it("reject frames that do not fit", () => {
    const shape = defineTruthTable([{ id: "p", label: "p", input: true }], 2);
    expect(() => checkTruthTableFrame(shape, truthTableFrame(shape, { rowMarks: { 5: "focus" } }))).toThrow(/Row 5/);
    expect(() => checkTruthTableFrame(shape, truthTableFrame(shape, { cellMarks: { "0:x": "focus" } }))).toThrow(/Cell/);
    expect(() => checkTruthTableFrame(shape, truthTableFrame(shape, { notes: { 0: "hi" } }))).toThrow(/note column/);
    expect(() => defineTruthTable([], 2)).toThrow();
  });
});
