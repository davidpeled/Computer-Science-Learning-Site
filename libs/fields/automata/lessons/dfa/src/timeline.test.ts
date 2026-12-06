import { describe, expect, it } from "vitest";
import { arrowsOf, arrowsOfShape, checkAutomatonFrame, runDfa, sortArrows, symbols } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { DFA, MACHINE, recordRun } from "./timeline";

const lines = SOURCE.split("\n");
const runs = [recordRun("1100"), recordRun("111")];

describe("the multiple-of-3 DFA", () => {
  it("accepts exactly the binary numbers divisible by 3", () => {
    for (let n = 0; n < 200; n++) expect(runDfa(DFA, symbols(n.toString(2))).accepted, String(n)).toBe(n % 3 === 0);
  });

  it("is drawn with exactly its own arrows", () => {
    expect(arrowsOfShape(MACHINE)).toEqual(sortArrows(arrowsOf(DFA)));
  });

  it("is the machine shown in the code", () => {
    for (const state of DFA.states) {
      const row = DFA.delta[state]!;
      expect(SOURCE).toContain(`${state}: { "0": "${row["0"]}", "1": "${row["1"]}" },`);
    }
    expect(SOURCE).toContain(`start: "${DFA.start}"`);
    expect(SOURCE).toContain(`accept: ["${DFA.accept.join('", "')}"]`);
  });
});

describe("DFA runs", () => {
  it("read one symbol a step and end with the verdict", () => {
    expect(runs[0]!).toHaveLength(6);
    expect(runs[0]!.at(-1)!.frame.result).toEqual({ accepted: true });
    expect(runs[1]!.at(-1)!.frame.result).toEqual({ accepted: false });
  });

  it("only mark what the machine has, and point at real lines", () => {
    for (const run of runs) {
      for (const step of run) {
        checkAutomatonFrame(MACHINE, step.frame);
        expect(step.caption.trim().length).toBeGreaterThan(10);
        for (const n of [step.line ?? []].flat()) expect(lines[n - 1]!.trim().length, `line ${n}`).toBeGreaterThan(0);
      }
    }
  });
});
