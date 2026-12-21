import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame } from "@cs/compilation-shared";
import { BLOCK, generate, LIVE_OUT, OPS, REGISTERS, type Instr } from "./codegen";
import { GENERATOR_SOURCE } from "./source";
import { recordCodegen, SHAPE } from "./timeline";

const CODE = ["LD R1, a", "LD R2, b", "SUB R2, R1, R2", "LD R3, c", "SUB R1, R1, R3", "ADD R2, R2, R1", "LD R3, d", "ADD R2, R2, R1", "ST a, R3", "ST d, R2"];

describe("the generator", () => {
  it("makes the expected code for the block", () => {
    expect(generate(BLOCK, LIVE_OUT, REGISTERS)).toEqual(CODE);
  });

  it("is the code shown on the page", () => {
    const shown = new Function("OPS", `${ts.transpile(GENERATOR_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn generate;`)(OPS) as typeof generate;
    const blocks: Instr[][] = [BLOCK, BLOCK.slice(0, 3), [...BLOCK, ...BLOCK.slice(0, 2)]];
    for (const block of blocks)
      for (const regs of [REGISTERS, ["R1", "R2"], ["R1", "R2", "R3", "R4"]]) expect(shown(block, LIVE_OUT, regs)).toEqual(generate(block, LIVE_OUT, regs));
  });

  it("spills when two registers are not enough", () => {
    const code = generate(BLOCK, LIVE_OUT, ["R1", "R2"]);
    expect(code.filter((c) => c.startsWith("ST")).length).toBeGreaterThan(2);
  });
});

describe("the player", () => {
  it("fits the trace on every step and ends on the generated code", () => {
    const timeline = recordCodegen();
    for (const step of timeline) {
      checkTraceFrame(SHAPE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(timeline.at(-1)!.frame.output!.lines).toEqual(CODE);
    expect(timeline.length).toBe(13);
  });
});
