import { describe, expect, it } from "vitest";
import { arrowsOf, arrowsOfShape, checkAutomatonFrame, runDfa, sortArrows, symbols } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { DFA, GROUPS, MINIMAL, MINIMAL_SHAPE, SHAPE, recordMinimalRun, recordRefinement } from "./timeline";

const lines = SOURCE.split("\n");
const refinement = recordRefinement();
const run = recordMinimalRun("bab");
const words = (max: number): string[] => {
  const out = [""];
  for (let n = 1; n <= max; n++) for (let i = 0; i < 2 ** n; i++) out.push(i.toString(2).padStart(n, "0").replace(/0/g, "a").replace(/1/g, "b"));
  return out;
};

describe("minimization", () => {
  it("finds the equivalent states", () => {
    expect(GROUPS).toEqual([["q0", "q3"], ["q1", "q4"], ["q2"]]);
  });

  it("keeps the language: the merged DFA accepts exactly what the original does (strings ending in ab)", () => {
    for (const word of words(9)) {
      const original = runDfa(DFA, symbols(word)).accepted;
      expect(original, word).toBe(word.endsWith("ab"));
      expect(runDfa(MINIMAL, symbols(word)).accepted, word).toBe(original);
    }
  });

  it("draws both machines with exactly their own arrows", () => {
    expect(arrowsOfShape(SHAPE)).toEqual(sortArrows(arrowsOf(DFA)));
    expect(arrowsOfShape(MINIMAL_SHAPE)).toEqual(sortArrows(arrowsOf(MINIMAL)));
  });
});

describe("minimization steps", () => {
  it("split once, then confirm every group, then merge", () => {
    expect(refinement).toHaveLength(9);
    expect(refinement.at(-1)!.frame.badges).toMatchObject({ q0: "group A", q3: "group A", q1: "group C", q4: "group C", q2: "group B" });
    expect(run.at(-1)!.frame.result).toEqual({ accepted: true });
  });

  it("only mark what the machines have, and point at real lines", () => {
    for (const step of refinement) {
      checkAutomatonFrame(SHAPE, step.frame);
      for (const n of [step.line ?? []].flat()) expect(lines[n - 1]!.trim().length, `line ${n}`).toBeGreaterThan(0);
    }
    for (const step of run) checkAutomatonFrame(MINIMAL_SHAPE, step.frame);
  });
});
