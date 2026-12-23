import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame, TREE_LABEL_MAX, TREE_MAX_LEAVES, TREE_MAX_NODES } from "@cs/visualization";
import { runProgram } from "@cs/formal-verification-shared";
import { SUM_SOURCE } from "./source";
import { BIG_STEP_TREE, derive, recordBigSteps, recordSmallSteps, RUN_SHAPE, START_N, SUM } from "./timeline";

/** The same text run by the JavaScript engine. */
const real = new Function("n", `let s;\n${ts.transpile(SUM_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn { n, s };`) as (n: number) => { n: number; s: number };

describe("the rules", () => {
  it("agree with JavaScript, in small steps and in big ones", () => {
    for (let n = 0; n <= 6; n++) {
      expect(runProgram(SUM, { n })).toEqual(real(n));
      expect(derive(SUM[1]!, { n, s: 0 }).after).toEqual(real(n));
    }
  });
});

describe("the players", () => {
  it("fit their renderers and point at real lines", () => {
    const small = recordSmallSteps();
    const big = recordBigSteps();
    small.forEach((step) => checkTraceFrame(RUN_SHAPE, step.frame));
    expect(small.at(-1)!.frame.verdict?.text).toBe(`Ends with s = ${real(START_N).s}`);
    for (const step of [...small, ...big]) {
      expect(step.caption).not.toMatch(/undefined|NaN/);
      expect(step.line).toBeLessThanOrEqual(SUM_SOURCE.split("\n").length);
    }
    expect(BIG_STEP_TREE.nodes.length).toBeLessThanOrEqual(TREE_MAX_NODES);
    expect(BIG_STEP_TREE.nodes.filter((node) => node.children.length === 0).length).toBeLessThanOrEqual(TREE_MAX_LEAVES);
    for (const node of BIG_STEP_TREE.nodes) expect(node.label.length).toBeLessThanOrEqual(TREE_LABEL_MAX);
    for (const { frame } of big) for (const badge of Object.values(frame.badges)) expect(badge.length).toBeLessThanOrEqual(8);
    expect(Object.values(big.at(-1)!.frame.marks).filter((mark) => mark === "settled")).toHaveLength(BIG_STEP_TREE.nodes.length - 1);
  });
});
