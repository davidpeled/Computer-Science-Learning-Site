import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkAutomatonFrame, symbols } from "@cs/automata-shared";
import { BRACKETS, cyk, isBalanced } from "./grammar";
import { WORDS } from "./lesson-data";
import { SOURCE } from "./source";
import { NO_MACHINE, recordParse } from "./timeline";

/** Every string of brackets up to `max` symbols. */
function* words(max: number): Generator<string> {
  for (let length = 1; length <= max; length++) {
    for (let bits = 0; bits < 2 ** length; bits++) yield [...bits.toString(2).padStart(length, "0")].map((b) => (b === "0" ? "(" : ")")).join("");
  }
}

/** The code shown on the page, run for real. */
const shownCyk = new Function(`${ts.transpile(SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn cyk;`)() as (word: string) => boolean;

describe("CYK on the brackets grammar", () => {
  it("accepts exactly the balanced strings, and so does the code shown", () => {
    for (const word of words(10)) {
      expect(cyk(BRACKETS, symbols(word)).accepted, word).toBe(isBalanced(word));
      expect(shownCyk(word), word).toBe(isBalanced(word));
    }
  });

  it("shows the same grammar in the code", () => {
    expect(SOURCE).toContain(`const pairs = [${BRACKETS.pairs.map((p) => `["${p.join('", "')}"]`).join(", ")}];`);
    expect(SOURCE).toContain(`const terminals = { "(": ["L"], ")": ["R"] };`);
  });

  it("fills (()) the way the lesson says", () => {
    const { table } = cyk(BRACKETS, symbols("(())"));
    expect(table.map((row) => row.map((c) => c.vars.join(",")))).toEqual([["L", "L", "R", "R"], ["", "S", ""], ["", "T"], ["S"]]);
  });
});

describe("CYK steps", () => {
  it("fill one cell a step after the first row, and end with the verdict", () => {
    const steps = recordParse("(())");
    expect(steps).toHaveLength(9);
    expect(steps.at(-1)!.frame.result).toEqual({ accepted: true, text: "In L" });
    expect(steps[6]!.caption).toBe("()): try every split into two shorter pieces. () + ) gives S R, and T → S R. So T. The other split gives nothing.");
    expect(recordParse("(()").at(-1)!.frame.result?.accepted).toBe(false);
  });

  it("only mark cells the table has, and fit on the stage", () => {
    for (const word of ["(())", ...WORDS]) for (const step of recordParse(word)) checkAutomatonFrame(NO_MACHINE, step.frame);
  });
});
