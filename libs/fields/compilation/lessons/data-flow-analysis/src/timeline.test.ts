import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame, useDef } from "@cs/compilation-shared";
import { LIVENESS_SOURCE } from "./source";
import { BLOCKS, CODE, liveness, recordLiveness, SHAPE, SUCC } from "./timeline";

const sorted = (m: Map<string, Set<string>>) => Object.fromEntries([...m].map(([k, v]) => [k, [...v].sort()]));

describe("the analysis", () => {
  it("finds the live variables of the loop", () => {
    const { IN, OUT, rounds } = liveness();
    expect(sorted(IN)).toEqual({ B1: ["a", "n"], B2: ["a", "i", "n", "s"], B3: ["a", "i", "n", "s"], B4: ["a", "i", "n", "s", "x"], B5: ["a", "i", "n", "s"], B6: ["s"] });
    expect(sorted(OUT).B6).toEqual([]);
    expect(rounds).toBe(3);
  });

  it("is the code shown on the page", () => {
    const shown = new Function("useDef", `${ts.transpile(LIVENESS_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn liveness;`)(useDef);
    const { IN, OUT } = shown(CODE, BLOCKS, SUCC);
    const ours = liveness();
    expect(sorted(IN)).toEqual(sorted(ours.IN));
    expect(sorted(OUT)).toEqual(sorted(ours.OUT));
  });
});

describe("the player", () => {
  it("fits the trace on every step and ends on the fixpoint", () => {
    const timeline = recordLiveness();
    for (const step of timeline) {
      checkTraceFrame(SHAPE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(timeline.at(-1)!.frame.verdict).toEqual({ holds: true, text: "Fixpoint after 3 rounds" });
  });
});
