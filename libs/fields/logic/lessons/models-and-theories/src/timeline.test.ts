import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTruthTableFrame } from "@cs/logic-shared";
import { CANDIDATES, CHECKED, type Structure } from "./lesson-data";
import { MODEL_SOURCE } from "./source";
import { asGraph, CANDIDATE_TABLE, candidateFrame, graphShape, recordCheck, verdictOf, type Graph } from "./timeline";

const checkModel = new Function(`${ts.transpile(MODEL_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn checkModel;`)() as (g: Graph) => string;

const say = (s: Structure) => {
  const v = verdictOf(s);
  return v.model ? "a model of T" : v.axiom === 1 ? `(1) fails: ${v.alone} has no neighbour` : `(2) fails: ${v.triangle.join(", ")} are a triangle`;
};

describe("checking models", () => {
  it("the code on the page agrees with the lesson on every structure", () => {
    for (const s of [CHECKED, ...CANDIDATES]) expect(checkModel(asGraph(s))).toBe(say(s));
    expect(say(CHECKED)).toBe("(2) fails: b, c, d are a triangle");
    expect(CANDIDATES.filter((s) => verdictOf(s).model).map((s) => s.name)).toEqual(["C4", "C5"]);
  });

  it("the player fits the graph and ends at the triangle", () => {
    const shape = graphShape(CHECKED);
    const keys = new Set(shape.edges.map((e) => `${e.from}-${e.to}`));
    const timeline = recordCheck(CHECKED);
    for (const step of timeline) {
      for (const key of Object.keys(step.frame.edgeMarks)) expect(keys.has(key)).toBe(true);
      expect(step.line).toBeDefined();
    }
    expect(timeline).toHaveLength(1 + 5 + 1 + 2);
    for (const s of CANDIDATES) expect(recordCheck(s).length).toBeGreaterThan(1);
  });

  it("the table of candidates fits the renderer", () => {
    checkTruthTableFrame(CANDIDATE_TABLE(CANDIDATES.length), candidateFrame(CANDIDATES));
  });
});
