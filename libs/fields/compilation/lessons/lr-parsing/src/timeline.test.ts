import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame, showProduction } from "@cs/compilation-shared";
import { PARSER_SOURCE } from "./source";
import { AUGMENTED, BROKEN, EXAMPLE, notSlrConflict, recordLR, SHAPE, SLR, TABLE_VALUES } from "./timeline";

/** The code shown on the page, run for real with the field's table (one action per cell: the grammar is SLR). */
const parse = new Function("show", `${ts.transpile(PARSER_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn parse;`)(showProduction) as (tokens: string[], t: unknown, g: unknown) => string[];
const table = { action: SLR.action.map((row) => new Map([...row].map(([t, cell]) => [t, cell[0]]))), goto: SLR.goto };

describe("the code shown on the page", () => {
  it("makes the same reductions as the recorded run, and rejects the broken input", () => {
    const reductions = recordLR(EXAMPLE).at(-1)!.frame.output!.lines;
    expect(parse(EXAMPLE, table, AUGMENTED)).toEqual(reductions);
    expect(reductions).toEqual(["F → id", "T → F", "F → id", "T → T * F", "E → T", "F → id", "T → F", "E → E + T"]);
    expect(() => parse(BROKEN, table, AUGMENTED)).toThrow();
  });
});

describe("the players", () => {
  it("fit the trace on every step", () => {
    for (const tokens of [EXAMPLE, BROKEN, ["(", "id", ")"], ["id", "+", "id", "*", "(", "id", ")"]]) {
      for (const step of recordLR(tokens)) {
        checkTraceFrame(SHAPE, step.frame);
        expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
      }
    }
  });

  it("follow the textbook's 14 moves and table", () => {
    expect(recordLR(EXAMPLE)).toHaveLength(14);
    expect(recordLR(BROKEN).at(-1)!.frame.verdict).toEqual({ holds: false, text: "Syntax error at token 3, )" });
    expect(TABLE_VALUES[0]).toEqual(["s5", "", "", "s4", "", "", "1", "2", "3"]);
    expect(TABLE_VALUES[2]).toEqual(["", "r2", "s7", "", "r2", "r2", "", "", ""]);
  });

  it("explains the conflict of the grammar that is not SLR", () => {
    expect(notSlrConflict()).toMatchObject({ state: 2, terminal: "=", actions: ["s6", "reduce by R → L"] });
  });
});
