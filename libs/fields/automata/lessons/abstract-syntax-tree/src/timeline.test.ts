import ts from "typescript";
import { describe, expect, it } from "vitest";
import { describeTree, labelOf as treeLabel, TREE_LABEL_MAX, TREE_MAX_LEAVES, TREE_MAX_NODES, type TreeFrame, type TreeShape } from "@cs/visualization";
import type { Timeline } from "@cs/visualization";
import { EXAMPLE, PARSE_TREE_EXAMPLE, SUGGESTIONS } from "./lesson-data";
import { PROGRAM, run, START_ENV } from "./program";
import { EVALUATE_SOURCE, PARSER_SOURCE } from "./source";
import { bracketed, evaluate, formatValue, parse, ParseError, parseTree, parseWith, spaced, STANDARD, type Expr, type Rules } from "./syntax";
import { astShape, recordBuild, recordEvaluate, recordProgram } from "./timeline";

/** The code shown on the page, run for real. */
const shown = <T,>(source: string, name: string) => new Function(`${ts.transpile(source, { target: ts.ScriptTarget.ES2022 })}\nreturn ${name};`)() as T;
const shownParse = shown<(source: string) => Expr>(PARSER_SOURCE, "parse");
const shownEvaluate = shown<(node: Expr) => number>(EVALUATE_SOURCE, "evaluate");

const EXPRESSIONS = [EXAMPLE, PARSE_TREE_EXAMPLE, ...SUGGESTIONS, "7", "((7))", "1 + 2 + 3 + 4", "1 * 2 + 3 * 4", "9 - (8 - (7 - 6))", "8 / 4 / 2 * 3", "12 / (2 + 4) - 1"];

/** Every way to fill a frame's ids must name a node of the shape, and the shape must fit the drawing. */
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

describe("the parser", () => {
  it("gives * and / precedence over + and -, and groups each level to the left", () => {
    expect(bracketed(parse("2 + 3 * 4"))).toBe("2 + (3 * 4)");
    expect(bracketed(parse("1 - 2 - 3"))).toBe("(1 - 2) - 3");
    expect(bracketed(parse(EXAMPLE))).toBe("(2 * (3 + 4)) - 5");
    expect(evaluate(parse(EXAMPLE))).toBe(9);
  });

  it("builds the same trees as the code shown on the page, and computes the same values", () => {
    for (const source of EXPRESSIONS) {
      expect(shownParse(source), source).toEqual(parse(source));
      expect(shownEvaluate(parse(source)), source).toBe(evaluate(parse(source)));
    }
  });

  it("builds the same trees by precedence climbing with the standard rules", () => {
    for (const source of EXPRESSIONS) expect(parseWith(source, STANDARD), source).toEqual(parse(source));
  });

  it("explains what is wrong with an expression it cannot parse", () => {
    const message = (source: string) => {
      try {
        parse(source);
      } catch (error) {
        expect(error).toBeInstanceOf(ParseError);
        return (error as ParseError).message;
      }
      throw new Error(`${source} parsed`);
    };
    expect(message("")).toMatch(/ends too early/);
    expect(message("2 +")).toMatch(/ends too early/);
    expect(message("(2 + 3")).toMatch(/never closed/);
    expect(message("2 + 3)")).toMatch(/no \( to close/);
    expect(message("2 3")).toMatch(/Expected an operator/);
    expect(message("2 + * 3")).toMatch(/Expected a number or \(/);
    expect(message("x + 1")).toMatch(/"x" is not part/);
    expect(message("12345 + 1")).toMatch(/4 digits/);
    expect(message("1+1+1+1+1+1+1+1")).toMatch(/7 numbers/);
  });
});

describe("precedence and grouping as settings", () => {
  const read = (source: string, rules: Rules) => bracketed(parseWith(source, rules));
  it("changes the shape of the tree, and so the answer", () => {
    expect(read("1 - 2 - 3", { precedence: "standard", grouping: "right" })).toBe("1 - (2 - 3)");
    expect(read("2 + 3 * 4", { precedence: "flat", grouping: "left" })).toBe("(2 + 3) * 4");
    expect(read("2 * 3 + 4", { precedence: "flat", grouping: "right" })).toBe("2 * (3 + 4)");
    expect(read("(1 - 2) - 3", { precedence: "standard", grouping: "right" })).toBe("(1 - 2) - 3");
  });

  it("fits every tree the reader can make on the page", () => {
    const widest = "1+2*3-4/5+6*7";
    for (const precedence of ["standard", "flat"] as const)
      for (const grouping of ["left", "right"] as const) {
        const root = parseWith(widest, { precedence, grouping });
        checkTree(astShape(root), recordEvaluate(root));
      }
  });
});

describe("the parse tree", () => {
  it("has a node per rule and a leaf per token, and marks the tokens the AST keeps", () => {
    const { shape, kept } = parseTree(PARSE_TREE_EXAMPLE);
    expect(describeTree(shape)).toBe(
      "A tree with 13 nodes, rooted at Expr. Expr has children Expr, + and Term. Expr has child Term. Term has child Factor. Factor has child 2. Term has children Term, * and Factor. Term has child Factor. Factor has child 3. Factor has child 4.",
    );
    expect(kept.map((id) => treeLabel(shape, id))).toEqual(["2", "+", "3", "*", "4"]);
    expect(parseTree("(1)").shape.nodes.map((node) => node.label)).toEqual(["Expr", "Term", "Factor", "(", "Expr", "Term", "Factor", "1", ")"]);
  });
});

describe("the players", () => {
  it("build the example one node at a time, and end with the whole tree", () => {
    const steps = recordBuild(EXAMPLE);
    expect(steps).toHaveLength(14);
    expect(steps[0]!.frame.hidden).toHaveLength(7);
    expect(steps.at(-1)!.frame.hidden).toEqual([]);
    expect(steps[8]!.caption).toBe(
      "The inner parseExpr stops at ), and parseFactor skips it and returns 3 + 4 as one operand. The brackets leave no node behind: the shape of the tree already says this part is worked out first.",
    );
    checkTree(astShape(parse(EXAMPLE)), steps);
  });

  it("evaluate children before their parent, and end with the value at the root", () => {
    const root = parse(EXAMPLE);
    const steps = recordEvaluate(root);
    const last = steps.at(-1)!.frame;
    expect(steps).toHaveLength(12);
    expect(last.visited.map((id) => treeLabel(astShape(root), id))).toEqual(["2", "3", "4", "+", "*", "5", "-"]);
    expect(last.badges["n0"]).toBe("9");
    checkTree(astShape(root), steps);
    for (const source of EXPRESSIONS) checkTree(astShape(parse(source)), recordEvaluate(parse(source)));
  });

  it("run the program's then branch and never visit the else branch", () => {
    const env = { ...START_ENV };
    run(PROGRAM, env);
    expect(env).toEqual({ x: 5, y: 10 });
    const steps = recordProgram();
    checkTree(PROGRAM, steps);
    const last = steps.at(-1)!.frame;
    expect(last.badges["then"]).toBe("y=10");
    expect(last.badges["else"]).toBeUndefined();
    for (const id of ["else", "y2", "zero"]) expect(last.marks[id]).toBe("dim");
    for (const id of ["if", "cond", "then", "times"]) expect(last.marks[id]).toBe("settled");
  });
});

describe("formatting", () => {
  it("writes values short enough for a badge", () => {
    expect([9, -4, 2.5, 1 / 3, 1 / 0, -1 / 0, 0 / 0, -0].map(formatValue)).toEqual(["9", "−4", "2.5", "0.33", "∞", "−∞", "undefined", "0"]);
    expect(spaced("2*(3+4)-5")).toBe("2 * (3 + 4) - 5");
  });
});
