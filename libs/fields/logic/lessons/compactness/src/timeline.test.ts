import ts from "typescript";
import { describe, expect, it } from "vitest";
import { evaluate, parseFormula, show, type Assignment, type Formula } from "@cs/logic-shared";
import { DEPTH, sigma } from "./lesson-data";
import { GROW_SOURCE } from "./source";
import { decided, recordGrow, search, searchTree } from "./timeline";

const grow = new Function("decided", "evaluate", `${ts.transpile(GROW_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn grow;`)(decided, evaluate) as (
  formulas: Formula[],
  depth: number,
) => Assignment[];

describe("the search", () => {
  it("keeps the same branches as the code on the page", () => {
    for (const [formulas, depth] of [
      [sigma(DEPTH), DEPTH],
      [sigma(6), 6],
      [[parseFormula("p1"), parseFormula("p1 → p2"), parseFormula("¬p2")], 2],
    ] as [Formula[], number][]) {
      const mine = search(formulas, depth).filter((node) => node.depth === depth && !node.killer).map((node) => node.env);
      expect(grow(formulas, depth)).toEqual(mine);
    }
  });

  it("finds the two alternating assignments of Σ, and nothing else", () => {
    expect(sigma(3).map((f) => show(f))).toEqual(["p1 ∨ p2", "p1 ↔ ¬p2", "p2 ↔ ¬p3"]);
    const alive = grow(sigma(5), 5);
    expect(alive).toHaveLength(2);
    for (const env of alive) for (let n = 1; n < 5; n++) expect(env[`p${n}`]).not.toBe(env[`p${n + 1}`]);
  });

  it("records a player that fits the tree renderer", () => {
    const nodes = search(sigma(DEPTH), DEPTH);
    const shape = searchTree(nodes);
    expect(shape.nodes.length).toBe(nodes.length);
    expect(shape.nodes.length).toBeLessThanOrEqual(16);
    expect(shape.nodes.filter((node) => node.children.length === 0).length).toBeLessThanOrEqual(7);
    const timeline = recordGrow(sigma(DEPTH), DEPTH, "test");
    expect(timeline).toHaveLength(nodes.length + 1);
    for (const step of timeline) expect(step.caption).not.toMatch(/undefined/);
    expect(timeline.at(-1)!.frame.hidden).toEqual([]);
  });
});
