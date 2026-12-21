import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame } from "@cs/compilation-shared";
import { PROGRAM_SOURCE } from "./source";
import { ARGUMENT, recordCalls, runFact, SHAPE } from "./timeline";

describe("the program", () => {
  it("prints the same value the recorded run computes", () => {
    const printed: number[] = [];
    new Function("print", `${ts.transpile(PROGRAM_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nmain();`)((x: number) => printed.push(x));
    expect(printed).toEqual([runFact(ARGUMENT, () => {})]);
  });
});

describe("the player", () => {
  it("fits the trace on every step", () => {
    for (const step of recordCalls()) {
      checkTraceFrame(SHAPE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
    }
  });

  it("grows the stack to fact(1) and back to main", () => {
    const timeline = recordCalls();
    const depths = timeline.map((step) => step.frame.stack!.cells.length);
    expect(Math.max(...depths)).toBe(ARGUMENT + 1);
    expect(depths.at(-1)).toBe(1);
    expect(timeline.at(-1)!.frame.verdict).toEqual({ holds: true, text: "fact(3) = 6, and the stack is back to main" });
  });
});
