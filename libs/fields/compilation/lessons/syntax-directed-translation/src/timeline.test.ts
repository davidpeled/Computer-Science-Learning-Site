import ts from "typescript";
import { describe, expect, it } from "vitest";
import { labelOf, TREE_LABEL_MAX } from "@cs/visualization";
import { postorder, type ParseNode } from "./parse-tree";
import { DECL_SOURCE, EVAL_SOURCE } from "./source";
import { DECL_TREE, recordDeclaration, recordEvaluation, ROOT, ruleOf, TREE, values } from "./timeline";

const shownVal = new Function(`${ts.transpile(EVAL_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn val;`)() as (n: unknown) => number;
const shownDeclare = new Function(`${ts.transpile(DECL_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn declare;`)() as (d: unknown, s: Map<string, string>) => void;
const withRules = (n: ParseNode): unknown => ({ ...n, rule: n.children.length ? ruleOf(n) : undefined, children: n.children.map(withRules) });

describe("the code shown on the page", () => {
  it("computes the same val as the lesson", () => {
    expect(shownVal(withRules(ROOT))).toBe(19);
    expect(values(ROOT).get(ROOT.id)).toBe(19);
  });

  it("declares every name with the type", () => {
    const symbols = new Map<string, string>();
    const list = { id: "c", rest: { id: "b", rest: { id: "a" } } };
    shownDeclare({ type: { name: "float" }, list }, symbols);
    expect([...symbols]).toEqual([["a", "float"], ["b", "float"], ["c", "float"]]);
  });
});

describe("the players", () => {
  it("name only nodes of their trees, with labels that fit", () => {
    for (const [shape, timeline] of [[TREE, recordEvaluation()], [DECL_TREE, recordDeclaration()]] as const) {
      const ids = new Set(shape.nodes.map((n) => n.id));
      for (const node of shape.nodes) expect(labelOf(shape, node.id).length).toBeLessThanOrEqual(TREE_LABEL_MAX);
      for (const step of timeline) {
        for (const id of [...Object.keys(step.frame.marks), ...Object.keys(step.frame.badges), ...step.frame.visited]) expect(ids.has(id), id).toBe(true);
        expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
      }
    }
  });

  it("evaluates every interior node once, children first", () => {
    const last = recordEvaluation().at(-1)!.frame;
    expect(last.visited).toEqual(postorder(ROOT).filter((n) => n.children.length).map((n) => n.id));
    expect(last.badges[ROOT.id]).toBe("19");
  });
});
