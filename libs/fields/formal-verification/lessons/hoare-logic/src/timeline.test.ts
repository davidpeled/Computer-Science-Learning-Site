import { describe, expect, it } from "vitest";
import { checkTraceFrame } from "@cs/visualization";
import { counterexample, holds, implies, runProgram, type Expr, type Statement } from "@cs/formal-verification-shared";
import { AFTER_ADD, BEFORE_ADD, IMPLICATIONS, INVARIANT, IN_LOOP, MULTIPLY, POST, PRE, SWAP, SWAP_CLAIMS, SWAP_POST, SWAP_PRE, SWAP_SIMPLE } from "./proofs";
import { OUTLINE_SHAPE, recordLoop, recordSwap } from "./timeline";

/** Runs `program` from every small state in which `pre` holds, and checks `post` where it ends. */
function tripleHolds(pre: Expr, program: Statement[], post: Expr, names: string[], range: number): boolean {
  const values = Array.from({ length: 2 * range + 1 }, (_, i) => i - range);
  const states = names.reduce<Record<string, number>[]>((envs, name) => envs.flatMap((env) => values.map((value) => ({ ...env, [name]: value }))), [{}]);
  return states.every((env) => !holds(pre, env) || holds(post, runProgram(program, env)!));
}

describe("the swap", () => {
  it("is true line by line when the program really runs", () => {
    const names = ["x", "y", "a", "b"];
    expect(tripleHolds(SWAP_PRE, SWAP, SWAP_POST, names, 2)).toBe(true);
    SWAP_CLAIMS.forEach((claim, index) => expect(tripleHolds(claim, SWAP.slice(index), SWAP_POST, names, 2)).toBe(true));
    expect(counterexample(implies(SWAP_PRE, SWAP_CLAIMS[0]!), -3, 3)).toBeNull();
    expect(counterexample(implies(SWAP_CLAIMS[0]!, SWAP_SIMPLE), -3, 3)).toBeNull();
  });
});

describe("the loop", () => {
  it("meets its specification, and each implication has no small counterexample", () => {
    expect(tripleHolds(PRE, MULTIPLY, POST, ["m", "n"], 5)).toBe(true);
    for (const { name, claim } of IMPLICATIONS) expect(counterexample(claim, -4, 4), name).toBeNull();
  });

  it("keeps the invariant through the two assignments of the body", () => {
    const loop = MULTIPLY.find((s) => s.kind === "while")!;
    const names = ["m", "n", "i", "r"];
    expect(tripleHolds(IN_LOOP, loop.body, INVARIANT, names, 3)).toBe(true);
    expect(tripleHolds(BEFORE_ADD, [loop.body[0]!], AFTER_ADD, names, 3)).toBe(true);
    expect(tripleHolds(AFTER_ADD, [loop.body[1]!], INVARIANT, names, 3)).toBe(true);
  });
});

describe("the players", () => {
  it("fit the renderer and end with every claim filled in", () => {
    for (const steps of [recordSwap(), recordLoop()]) {
      for (const step of steps) {
        checkTraceFrame(OUTLINE_SHAPE, step.frame);
        expect(step.caption).not.toMatch(/undefined|NaN/);
      }
      expect(steps.at(-1)!.frame.output!.lines.some((line) => line.includes("?"))).toBe(false);
    }
  });
});
