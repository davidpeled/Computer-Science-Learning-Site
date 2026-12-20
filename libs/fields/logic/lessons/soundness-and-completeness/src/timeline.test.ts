import ts from "typescript";
import { describe, expect, it } from "vitest";
import { assignments, checkProof, checkTruthTableFrame, classify, evaluate, parseFormula, variablesOf, type Assignment, type Formula } from "@cs/logic-shared";
import { HYPOTHESES, PROOF, TAUTOLOGY } from "./lesson-data";
import { KALMAR_SOURCE, SOUND_SOURCE } from "./source";
import { kalmarTree, recordKalmar, recordSoundness, soundTable } from "./timeline";

const run = (source: string, name: string, ...deps: [string, unknown][]) =>
  new Function(...deps.map(([n]) => n), `${ts.transpile(source, { target: ts.ScriptTarget.ES2022 })}\nreturn ${name};`)(...deps.map(([, d]) => d));

const isSound = run(SOUND_SOURCE, "isSound", ["assignments", assignments], ["evaluate", evaluate]) as (lines: Formula[], hyps: Formula[], vars: string[]) => boolean;
const rowOf = (fixed: string[]): Assignment => Object.fromEntries(fixed.map((literal) => (literal.startsWith("¬") ? [literal.slice(1), false] : [literal, true])));
const provable = run(KALMAR_SOURCE, "provable", ["evaluate", evaluate], ["rowOf", rowOf]) as (phi: Formula, vars: string[], fixed: string[]) => boolean;

describe("soundness", () => {
  it("the proof checks, and the code on the page finds it sound", () => {
    expect(checkProof(PROOF, HYPOTHESES)).toBeNull();
    expect(isSound(PROOF.map((l) => l.formula), HYPOTHESES, ["p", "q", "r"])).toBe(true);
    expect(isSound([parseFormula("q")], [parseFormula("p")], ["p", "q"])).toBe(false);
  });

  it("the player checks every row and ends on the verdict", () => {
    const timeline = recordSoundness(PROOF, HYPOTHESES);
    expect(timeline).toHaveLength(2 + 8);
    for (const step of timeline) {
      checkTruthTableFrame(soundTable(PROOF), step.frame);
      expect(step.line).toBeDefined();
    }
    expect(timeline.at(-1)!.frame.verdict).toEqual({ holds: true, text: "Sound: p, p → q, q → r ⊨ r" });
  });
});

describe("completeness", () => {
  it("the recursion on the page proves exactly the tautologies", () => {
    for (const source of ["p → p", "p ∨ ¬p", "(p → q) → (¬q → ¬p)", "p → q", "(p ∧ q) → p", "p ∧ ¬p", "(p → q) ∨ (q → p)"]) {
      const f = parseFormula(source);
      expect(provable(f, variablesOf(f), [])).toBe(classify(f) === "tautology");
    }
  });

  it("the player visits the tree in post-order and proves the tautology", () => {
    const timeline = recordKalmar(TAUTOLOGY);
    const shape = kalmarTree(TAUTOLOGY);
    expect(shape.nodes).toHaveLength(7);
    expect(timeline).toHaveLength(1 + 7);
    expect(timeline.at(-1)!.frame.visited).toEqual(["p-q", "p-nq", "p", "np-q", "np-nq", "np", "root"]);
    for (const step of timeline) expect(step.caption).not.toMatch(/undefined/);
    expect(recordKalmar(parseFormula("p → q")).at(-1)!.frame.marks.root).toBe("change");
  });
});
