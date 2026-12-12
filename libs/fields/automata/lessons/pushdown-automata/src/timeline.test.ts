import { describe, expect, it } from "vitest";
import { arrowsOfShape, checkAutomatonFrame, sortArrows, symbols } from "@cs/automata-shared";
import { ruleLabel, runPda } from "./pda";
import { SOURCE, accepts } from "./source";
import { INPUTS } from "./lesson-data";
import { MACHINE, PDA, recordRun } from "./timeline";

const isAnBn = (s: string) => {
  const n = s.length / 2;
  return Number.isInteger(n) && s === "a".repeat(n) + "b".repeat(n);
};

/** Every string over {a, b} up to `max` symbols. */
function* strings(max: number): Generator<string> {
  yield "";
  for (let length = 1; length <= max; length++) {
    for (let bits = 0; bits < 2 ** length; bits++) yield [...bits.toString(2).padStart(length, "0")].map((b) => (b === "0" ? "a" : "b")).join("");
  }
}

describe("the aⁿbⁿ PDA", () => {
  it("accepts exactly aⁿbⁿ, and so does the code shown beside it", () => {
    for (const s of strings(8)) {
      expect(runPda(PDA, symbols(s)).accepted, s).toBe(isAnBn(s));
      expect(accepts(s), s).toBe(isAnBn(s));
    }
  });

  it("is drawn with exactly its own rules", () => {
    expect(arrowsOfShape(MACHINE)).toEqual(sortArrows(PDA.rules.map((r) => ({ from: r.from, to: r.to, label: ruleLabel(r) }))));
  });

  it("shows the runnable code", () => {
    for (const line of accepts.toString().split("\n").map((l) => l.trim()).filter((l) => l.startsWith("stack.") || l.startsWith("return"))) {
      expect(SOURCE, line).toContain(line);
    }
  });
});

describe("PDA runs", () => {
  it("take one step per move, plus the start and the verdict", () => {
    expect(recordRun("aabb")).toHaveLength(8);
    expect(recordRun("aabb").at(-1)!.frame.result).toEqual({ accepted: true });
    expect(recordRun("aab").at(-1)!.frame.result).toEqual({ accepted: false });
    expect(recordRun("aab").at(-1)!.caption).toMatch(/1 A, an a never matched/);
    expect(recordRun("abb").at(-1)!.caption).toMatch(/^Stuck: the next symbol is b/);
  });

  it("only mark what the machine has, and fit on the stage", () => {
    for (const input of ["aabb", ...INPUTS]) for (const step of recordRun(input)) checkAutomatonFrame(MACHINE, step.frame);
  });
});
