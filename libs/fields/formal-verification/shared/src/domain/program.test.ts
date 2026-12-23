import { describe, expect, it } from "vitest";
import { counterexample, holds, implies, parseExpr, show, simplify, substitute } from "./expression";
import { parseProgram, runProgram, showStatement, stepOnce } from "./program";
import { obligationsOf, weakestPrecondition } from "./weakest-precondition";

const MULTIPLY = `r = 0;
i = 0;
while (i < n) {
  r = r + m; // once per round
  i = i + 1;
}`;

describe("expressions", () => {
  it("are read and shown with only the parentheses they need", () => {
    for (const text of ["r = m*i ∧ i ≤ n", "x-(y-z) = 0", "(a = 1 ∧ b = 2) ∨ c = 3", "m*(i+1) > 0", "(x > hi → lo ≤ hi) ∧ (x ≤ hi → lo ≤ x)", "x-y-z = 1"]) {
      expect(show(parseExpr(text))).toBe(text);
    }
    expect(show(parseExpr("a <= 3 && !(b == 2 || c != 1)"))).toBe("a ≤ 3 ∧ ¬(b = 2 ∨ c ≠ 1)");
    expect(show(parseExpr("a <= 3 && b > 1"), true)).toBe("a≤3 ∧ b>1");
  });

  it("rejects what it cannot read", () => {
    for (const text of ["a +", "(a", "a b", "a # b"]) expect(() => parseExpr(text)).toThrow();
  });

  it("simplify never changes what a claim says", () => {
    for (const text of ["x+y-(x+y-y) = b ∧ x+y-y = a", "(x > y → y ≤ y) ∧ (x ≤ y → 0 < 1)", "¬(x+1 > x) ∨ a = 2*b-b", "x*y = y*x → a < b", "0-x < 3"]) {
      const claim = parseExpr(text);
      const same = simplify(claim);
      for (const x of [-2, 0, 3]) for (const y of [-1, 2]) for (const a of [-1, 2, 3]) for (const b of [0, 2]) expect(holds(same, { x, y, a, b })).toBe(holds(claim, { x, y, a, b }));
    }
    expect(show(simplify(parseExpr("x+y-(x+y-y) = b")))).toBe("y = b");
  });

  it("finds a small counterexample, or none", () => {
    expect(counterexample(parseExpr("x < y → x+1 ≤ y"), -4, 4)).toBeNull();
    expect(counterexample(parseExpr("x ≤ y → x+1 ≤ y"), -4, 4)).toEqual({ x: 0, y: 0 });
  });
});

describe("programs", () => {
  it("know their lines and run", () => {
    const program = parseProgram(MULTIPLY);
    expect(program.map((s) => s.line)).toEqual([1, 2, 3]);
    expect(program.map(showStatement)).toEqual(["r = 0;", "i = 0;", "while (i < n) { … }"]);
    expect(runProgram(program, { m: 7, n: 6 })).toMatchObject({ r: 42, i: 6 });
    expect(runProgram(parseProgram("while (x > 0) { x = x + 1; }"), { x: 1 }, 100)).toBeNull();
    expect(stepOnce({ todo: [], env: {} })).toBeNull();
  });
});

describe("the weakest precondition", () => {
  it("of loop-free code is true exactly when the code ends well", () => {
    const program = parseProgram("if (x < lo) x = lo;\nif (x > hi) { x = hi; } else { x = x + 0; }");
    const post = parseExpr("lo ≤ x ∧ x ≤ hi");
    const pre = weakestPrecondition(program, post);
    for (let x = -3; x <= 3; x++) for (let lo = -3; lo <= 3; lo++) for (let hi = -3; hi <= 3; hi++) {
      expect(holds(pre, { x, lo, hi })).toBe(holds(post, runProgram(program, { x, lo, hi })!));
    }
  });

  it("of a loop leaves three obligations that a good invariant meets and a weak one does not", () => {
    const program = parseProgram(MULTIPLY);
    const check = (invariant: string) =>
      obligationsOf(parseExpr("n ≥ 0"), program, parseExpr("r = m*n"), { 3: parseExpr(invariant) }).map(({ name, given, prove }) => [name, counterexample(implies(given, prove), -3, 3) === null]);
    expect(check("r = m*i ∧ i ≤ n")).toEqual([["start", true], ["keep", true], ["finish", true]]);
    expect(check("r = m*i")).toEqual([["start", true], ["keep", true], ["finish", false]]);
    expect(() => weakestPrecondition(program, parseExpr("r = m*n"))).toThrow(/invariant/);
  });

  it("substitutes everywhere", () => {
    expect(show(substitute(parseExpr("x > 0 ∧ y = x"), "x", parseExpr("x + 1")))).toBe("x+1 > 0 ∧ y = x+1");
  });
});
