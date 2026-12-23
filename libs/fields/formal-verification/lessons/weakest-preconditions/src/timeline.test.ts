import { describe, expect, it } from "vitest";
import { checkTraceFrame } from "@cs/visualization";
import { and, counterexample, holds, implies, negate, show, substitute, weakestPrecondition, type Expr, type Statement } from "@cs/formal-verification-shared";
import { CLAMP_SOURCE, MULTIPLY_SOURCE, WP_SOURCE } from "./source";
import { CLAMP, CLAMP_POST, CLAMP_PRE, CLAMP_SHAPE, FIRST, LOOP_SHAPE, MIDDLE, MULTIPLY, obligationsWith, POST, recordClamp, recordObligations, rowsWith, SECOND, STRONG, WEAK } from "./timeline";

/** Whether two claims agree for all small values. */
const same = (a: Expr, b: Expr) => counterexample(and(implies(a, b), implies(b, a)), -3, 3) === null;

describe("the clamp", () => {
  it("needs exactly lo ≤ hi", () => {
    expect(same(weakestPrecondition(CLAMP, CLAMP_POST), CLAMP_PRE)).toBe(true);
    expect(same(weakestPrecondition(CLAMP.slice(1), CLAMP_POST), MIDDLE)).toBe(true);
  });

  it("is shortened in the table without changing what each branch needs", () => {
    for (const { knowing, need, shorter } of [...SECOND, ...FIRST]) expect(same(and(knowing, need), and(knowing, shorter)), show(need)).toBe(true);
  });
});

describe("the loop", () => {
  it("fails only at the end with the weak invariant, and nowhere with the strong one", () => {
    expect(rowsWith(WEAK).filter((row) => row.broken).map((row) => row.id)).toEqual(["finish"]);
    expect(rowsWith(STRONG).filter((row) => row.broken)).toEqual([]);
    const { given, prove, broken } = rowsWith(WEAK).at(-1)!;
    expect(holds(given, broken!) && !holds(prove, broken!)).toBe(true);
  });
});

describe("the function on the page", () => {
  type Shown = Record<string, unknown>;
  const sequence = (list: Statement[]): Shown => (list.length === 0 ? { kind: "assign", name: "_", value: { kind: "number", value: 0 } } : list.length === 1 ? convert(list[0]!) : { kind: "sequence", first: convert(list[0]!), second: sequence(list.slice(1)) });
  const convert = (statement: Statement): Shown => {
    if (statement.kind === "assign") return { ...statement };
    if (statement.kind === "if") return { kind: "if", test: statement.test, then: sequence(statement.then), else: sequence(statement.else) };
    return { kind: "while", test: statement.test, body: sequence(statement.body), invariant: STRONG };
  };
  const proofs: Expr[] = [];
  const wp = new Function("replace", "and", "implies", "not", "prove", `${WP_SOURCE}\nreturn wp;`)(substitute, and, implies, negate, (claim: Expr) => proofs.push(claim)) as (statement: Shown, after: Expr) => Expr;

  it("computes what the field's own does", () => {
    expect(show(wp(sequence(CLAMP), CLAMP_POST))).toBe(show(weakestPrecondition(CLAMP, CLAMP_POST)));
    expect(show(wp(sequence(MULTIPLY), POST))).toBe(show(obligationsWith(STRONG)[0]!.prove));
    expect(proofs.map((claim) => show(claim))).toEqual(obligationsWith(STRONG).slice(1).map(({ given, prove }) => show(implies(given, prove))));
  });
});

describe("the players", () => {
  it("fit their renderers and point at real lines", () => {
    for (const [shape, steps, source] of [
      [CLAMP_SHAPE, recordClamp(), CLAMP_SOURCE],
      [LOOP_SHAPE, recordObligations(), MULTIPLY_SOURCE],
    ] as const) {
      for (const step of steps) {
        checkTraceFrame(shape, step.frame);
        expect(step.caption).not.toMatch(/undefined|NaN/);
        for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(source.split("\n").length);
      }
    }
  });
});
