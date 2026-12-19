import ts from "typescript";
import { describe, expect, it } from "vitest";
import { assignments, checkTruthTableFrame, classify, evaluate, parseFormula, variablesOf, type Formula } from "@cs/logic-shared";
import { FALLACY, KINDS, MODUS_PONENS, SUGGESTIONS } from "./lesson-data";
import { TABLE_SOURCE } from "./source";
import { recordTable, tableShape, verdictOf } from "./timeline";

/** The code shown on the page, run for real with the field's evaluator. */
const shown = new Function("evaluate", `${ts.transpile(TABLE_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn { truthTable, classify };`)(evaluate) as {
  truthTable: (f: Formula, vars: string[]) => { env: Record<string, boolean>; value: boolean }[];
  classify: (f: Formula, vars: string[]) => string;
};
const ALL = [MODUS_PONENS, FALLACY, ...KINDS, ...SUGGESTIONS.map((text) => parseFormula(text))];

describe("the code shown on the page", () => {
  it("lists the same rows, in the same order, as the field's tables", () => {
    for (const formula of ALL) {
      const names = variablesOf(formula);
      expect(shown.truthTable(formula, names).map((row) => row.env)).toEqual(assignments(names));
      const kind = classify(formula);
      expect(shown.classify(formula, names)).toBe(kind === "contingent" ? "satisfiable" : kind);
    }
  });
});

describe("the table player", () => {
  it("fits the table on every step, for the lesson's formula and every suggestion", () => {
    for (const formula of ALL) {
      const shape = tableShape(formula);
      for (const step of recordTable(formula)) {
        checkTruthTableFrame(shape, step.frame);
        expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
        expect(step.line).toBeDefined();
      }
    }
  });

  it("ends on the full table and the right verdict", () => {
    const timeline = recordTable(MODUS_PONENS);
    const last = timeline.at(-1)!;
    expect(last.frame.values.every((row) => row.every((cell) => cell !== null))).toBe(true);
    expect(last.frame.verdict).toEqual({ holds: true, text: "A tautology: true in all 4 rows" });
    expect(timeline).toHaveLength(8);
    expect(verdictOf(FALLACY).text).toBe("Satisfiable, not a tautology: true in 3 of 4 rows");
    expect(verdictOf(parseFormula("p ∧ ¬p")).holds).toBe(false);
  });

  it("finds the fallacy's counterexample in row 2", () => {
    expect(evaluate(FALLACY, assignments(["p", "q"])[1]!)).toBe(false);
  });
});
