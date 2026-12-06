import { describe, expect, it } from "vitest";
import { arrowsOf, arrowsOfShape, checkAutomatonFrame, runNfa, sortArrows, symbols } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { EITHER, EITHER_SHAPE, ENDS_AB, ENDS_AB_SHAPE, recordRun } from "./timeline";

const lines = SOURCE.split("\n");
const words = (max: number): string[] => {
  const out = [""];
  for (let n = 1; n <= max; n++) for (let i = 0; i < 2 ** n; i++) out.push(i.toString(2).padStart(n, "0").replace(/0/g, "a").replace(/1/g, "b"));
  return out;
};

describe("the NFAs", () => {
  it("accept exactly their languages", () => {
    for (const word of words(8)) {
      expect(runNfa(ENDS_AB, symbols(word)).accepted, word).toBe(word.endsWith("ab"));
      expect(runNfa(EITHER, symbols(word)).accepted, word).toBe(/^a*b$/.test(word) || /^ab*$/.test(word));
    }
  });

  it("are drawn with exactly their own arrows", () => {
    expect(arrowsOfShape(ENDS_AB_SHAPE)).toEqual(sortArrows(arrowsOf(ENDS_AB)));
    expect(arrowsOfShape(EITHER_SHAPE)).toEqual(sortArrows(arrowsOf(EITHER)));
  });
});

describe("NFA runs", () => {
  const runs = [
    { run: recordRun(ENDS_AB, "abab"), shape: ENDS_AB_SHAPE, accepted: true },
    { run: recordRun(EITHER, "ab"), shape: EITHER_SHAPE, accepted: true },
  ];

  it("follow every guess and end with the verdict", () => {
    expect(runs[0]!.run).toHaveLength(6);
    expect(runs[1]!.run).toHaveLength(5);
    for (const { run, accepted } of runs) expect(run.at(-1)!.frame.result).toEqual({ accepted });
    // Reading the second a from {q0, q2}: q2 has no a-arrow, so that guess dies.
    expect(runs[0]!.run[3]!.frame.badges).toEqual({ q2: "stuck" });
  });

  it("only mark what the machine has, and point at real lines", () => {
    for (const { run, shape } of runs) {
      for (const step of run) {
        checkAutomatonFrame(shape, step.frame);
        for (const n of [step.line ?? []].flat()) expect(lines[n - 1]!.trim().length, `line ${n}`).toBeGreaterThan(0);
      }
    }
  });
});
