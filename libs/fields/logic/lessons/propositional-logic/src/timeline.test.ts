import ts from "typescript";
import { describe, expect, it } from "vitest";
import { TREE_LABEL_MAX, TREE_MAX_LEAVES, TREE_MAX_NODES, type Timeline, type TreeFrame, type TreeShape } from "@cs/visualization";
import { assignments, evaluate, parseFormula, variablesOf, type Formula } from "@cs/logic-shared";
import { RULE, RULE_ENV, SUGGESTIONS } from "./lesson-data";
import { EVALUATE_SOURCE } from "./source";
import { formulaShape, recordEvaluate } from "./timeline";

/** The code shown on the page, run for real. */
const shownEvaluate = new Function(`${ts.transpile(EVALUATE_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn evaluate;`)() as (f: Formula, env: Record<string, boolean>) => boolean;

function checkTree(shape: TreeShape, timeline: Timeline<TreeFrame>) {
  const ids = new Set(shape.nodes.map((node) => node.id));
  expect(shape.nodes.length).toBeLessThanOrEqual(TREE_MAX_NODES);
  expect(shape.nodes.filter((node) => node.children.length === 0).length).toBeLessThanOrEqual(TREE_MAX_LEAVES);
  for (const node of shape.nodes) expect(node.label.length).toBeLessThanOrEqual(TREE_LABEL_MAX);
  for (const { frame, caption } of timeline) {
    expect(caption).not.toMatch(/undefined|NaN|\[object/);
    for (const id of [...Object.keys(frame.marks), ...frame.hidden, ...frame.visited, ...Object.keys(frame.badges)]) expect(ids.has(id), id).toBe(true);
  }
}

describe("the evaluator shown on the page", () => {
  it("gives the same value as the field's evaluator for every row of every suggestion", () => {
    for (const text of SUGGESTIONS) {
      const formula = parseFormula(text);
      for (const env of assignments(variablesOf(formula))) expect(shownEvaluate(formula, env), text).toBe(evaluate(formula, env));
    }
  });
});

describe("the evaluation player", () => {
  const timeline = recordEvaluate(RULE, RULE_ENV);

  it("fits the tree renderer and names only real nodes", () => {
    checkTree(formulaShape(RULE), timeline);
    for (const text of SUGGESTIONS) checkTree(formulaShape(parseFormula(text)), recordEvaluate(parseFormula(text), Object.fromEntries(variablesOf(parseFormula(text)).map((n) => [n, true]))));
  });

  it("finishes every node after its children and ends on the formula's value", () => {
    const last = timeline.at(-1)!;
    expect(last.frame.visited).toHaveLength(formulaShape(RULE).nodes.length);
    expect(last.frame.visited.at(-1)).toBe("n0");
    expect(last.caption).toContain("is true");
    expect(timeline.map((step) => step.caption).join(" ")).toContain("F ∨ T is T");
  });

  it("points every step at a line of the code", () => {
    const lines = EVALUATE_SOURCE.split("\n").length;
    for (const step of timeline) {
      expect(step.line, step.caption).toBeDefined();
      for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(lines);
    }
  });
});
