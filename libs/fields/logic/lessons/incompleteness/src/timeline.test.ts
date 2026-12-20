import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTruthTableFrame } from "@cs/logic-shared";
import { ENCODED, FORMULAS } from "./lesson-data";
import { DIAGONAL_SOURCE, NUMBER_SOURCE } from "./source";
import { decode, diagonalTable, encode, numberTable, recordDiagonal, recordNumbering } from "./timeline";

const run = (source: string, name: string) => new Function(`${ts.transpile(source, { target: ts.ScriptTarget.ES2022 })}\nreturn ${name};`)();
const godelNumber = run(NUMBER_SOURCE, "godelNumber") as (formula: string) => bigint;
const diagonal = run(DIAGONAL_SOURCE, "diagonal") as (provable: (k: number, n: number) => boolean, count: number) => boolean[];

describe("Gödel numbering", () => {
  it("the code on the page gives the lesson's numbers, and they decode back", () => {
    for (const formula of [ENCODED, "∀x(x=x)", "(0=0)→(S0=S0)", "¬∀x¬(x=0)"]) {
      expect(godelNumber(formula)).toBe(encode(formula).at(-1)!.soFar);
      expect(decode(godelNumber(formula))).toBe(formula);
    }
    expect(godelNumber(ENCODED)).toBe(1476875n);
  });

  it("the player fits the table", () => {
    const timeline = recordNumbering(ENCODED);
    expect(timeline).toHaveLength(2 + [...ENCODED].length);
    for (const step of timeline) {
      checkTruthTableFrame(numberTable([...ENCODED].length), step.frame);
      expect(step.line).toBeDefined();
    }
  });
});

describe("the diagonal", () => {
  it("D, as the code on the page builds it, differs from every row", () => {
    const provable = (k: number, n: number) => FORMULAS[k]!.holds(n);
    const d = diagonal(provable, FORMULAS.length);
    FORMULAS.forEach((_, k) => expect(d[k]).not.toBe(provable(k, k)));
    const timeline = recordDiagonal();
    expect(timeline.at(-1)!.frame.values.at(-1)).toEqual(["D", ...d]);
    for (const step of timeline) checkTruthTableFrame(diagonalTable(FORMULAS.length), step.frame);
  });
});
