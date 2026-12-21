import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame, firstSets, followSets, parseGrammar, showSet, type Grammar } from "@cs/compilation-shared";
import { FIRST_SOURCE, FOLLOW_SOURCE } from "./source";
import { GRAMMAR, recordSets, setsShape, SHAPE } from "./timeline";

type Sets = Map<string, Set<string>>;
/** The code shown on the page, run for real. */
const shown = new Function(`${ts.transpile(`${FIRST_SOURCE}\n${FOLLOW_SOURCE}`, { target: ts.ScriptTarget.ES2022 })}\nreturn { firstSets, followSets };`)() as {
  firstSets: (g: Grammar) => Sets;
  followSets: (g: Grammar, first: Sets) => Sets;
};
const OTHER = parseGrammar("S → A B c\nA → a | ε\nB → b | ε");

const show = (g: Grammar, sets: Sets) => Object.fromEntries([...sets].map(([key, set]) => [key, showSet(g, set)]));

describe("the code shown on the page", () => {
  it("computes the same sets as the field's own", () => {
    for (const g of [GRAMMAR, OTHER]) {
      const first = firstSets(g).sets;
      expect(show(g, shown.firstSets(g))).toEqual(show(g, first));
      expect(show(g, shown.followSets(g, first))).toEqual(show(g, followSets(g, first).sets));
    }
  });
});

describe("the players", () => {
  it("fit the trace on every step", () => {
    for (const g of [GRAMMAR, OTHER]) {
      const shape = setsShape(g);
      for (const which of ["first", "follow"] as const) {
        for (const step of recordSets(g, which)) {
          checkTraceFrame(shape, step.frame);
          expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
          expect(step.line).toBeDefined();
        }
      }
    }
  });

  it("end on the textbook's sets", () => {
    const first = recordSets(GRAMMAR, "first").at(-1)!.frame.table!.values.map((row) => row[0]);
    const follow = recordSets(GRAMMAR, "follow").at(-1)!.frame.table!.values.map((row) => row[1]);
    expect(first).toEqual(["{ (, id }", "{ +, ε }", "{ (, id }", "{ *, ε }", "{ (, id }"]);
    expect(follow).toEqual(["{ ), $ }", "{ ), $ }", "{ +, ), $ }", "{ +, ), $ }", "{ +, *, ), $ }"]);
    expect(SHAPE.table!.rows.map((r) => r.label)).toEqual(["E", "E'", "T", "T'", "F"]);
  });
});
