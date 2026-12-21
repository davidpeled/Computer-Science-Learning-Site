import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame, showProduction, type Production } from "@cs/compilation-shared";
import { PARSER_SOURCE } from "./source";
import { BROKEN, EXAMPLE, GRAMMAR, recordLL1, SHAPE, TABLE } from "./timeline";

/** The code shown on the page, run for real with the field's table. */
const parse = new Function("show", `${ts.transpile(PARSER_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn parse;`)(showProduction) as (
  tokens: string[],
  table: Map<string, Map<string, Production>>,
  g: typeof GRAMMAR,
) => string[];
const table = new Map([...TABLE].map(([n, row]) => [n, new Map([...row].map(([t, cell]) => [t, GRAMMAR.productions[cell[0]!]!]))]));

describe("the code shown on the page", () => {
  it("uses the same productions as the recorded run, and rejects the broken input", () => {
    const used = recordLL1(EXAMPLE).at(-1)!.frame.output!.lines;
    expect(parse(EXAMPLE, table, GRAMMAR)).toEqual(used);
    expect(used).toHaveLength(11);
    expect(() => parse(BROKEN, table, GRAMMAR)).toThrow();
  });
});

describe("the players", () => {
  it("fit the trace on every step", () => {
    for (const tokens of [EXAMPLE, BROKEN, ["(", "id", ")"], ["id", ")"]]) {
      for (const step of recordLL1(tokens)) {
        checkTraceFrame(SHAPE, step.frame);
        expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
      }
    }
  });

  it("accept the example and stop the broken input at the *", () => {
    expect(recordLL1(EXAMPLE).at(-1)!.frame.verdict).toEqual({ holds: true, text: "Accepted: 5 tokens, 11 expansions" });
    expect(recordLL1(BROKEN).at(-1)!.frame.verdict).toEqual({ holds: false, text: "Syntax error at token 3, *" });
    expect(recordLL1(EXAMPLE)).toHaveLength(17);
  });
});
