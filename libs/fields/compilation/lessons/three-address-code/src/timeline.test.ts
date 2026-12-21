import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame, type Expr } from "@cs/compilation-shared";
import { BODY, CONDITION, translateIf, type Bool } from "./backpatch";
import { BACKPATCH_SOURCE, GEN_SOURCE } from "./source";
import { LOWERED, PATCH_SHAPE, QUAD_SHAPE, quadruple, recordBackpatch, recordGen, STATEMENT } from "./timeline";

describe("the code shown on the page", () => {
  it("emits the same instructions as the field's translator", () => {
    let temps = 0;
    const gen = new Function("newTemp", `${ts.transpile(GEN_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn gen;`)(() => `t${++temps}`) as (e: Expr, code: string[]) => string;
    const code: string[] = [];
    const value = gen(STATEMENT.value, code);
    expect([...code, `a = ${value}`]).toEqual(LOWERED.code);
    expect(LOWERED.code).toEqual(["t1 = minus c", "t2 = b * t1", "t3 = minus c", "t4 = b * t3", "t5 = t2 + t4", "a = t5"]);
  });

  it("backpatches to the textbook's code (figure 6.45)", () => {
    const code: string[] = [];
    const run = new Function(
      "emit",
      "nextInstr",
      "backpatch",
      `${ts.transpile(BACKPATCH_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn cond;`,
    )(
      (text: string) => code.push(text) + 99,
      () => 100 + code.length,
      (list: number[], to: number) => list.forEach((at) => (code[at - 100] = code[at - 100]!.replace("goto _", `goto ${to}`))),
    ) as (b: Bool) => { t: number[]; f: number[] };
    const lists = run(CONDITION);
    expect(lists).toEqual({ t: [100, 104], f: [103, 105] });
    const mine = translateIf(CONDITION, BODY);
    expect(mine).toEqual(["if x < 100 goto 106", "goto 102", "if x > 200 goto 104", "goto 107", "if x != y goto 106", "goto 107", "x = 0"]);
    expect(code).toEqual(mine.slice(0, 6).map((line, i) => (lists.t.includes(100 + i) || lists.f.includes(100 + i) ? line.replace(/goto \d+/, "goto _") : line)));
  });
});

describe("the players", () => {
  it("fit the trace on every step", () => {
    for (const step of recordGen()) {
      checkTraceFrame(QUAD_SHAPE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
    }
    for (const step of recordBackpatch()) {
      checkTraceFrame(PATCH_SHAPE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
    }
  });

  it("end on the full code", () => {
    expect(recordGen().at(-1)!.frame.table!.values.map((row) => row.join(" "))).toEqual(LOWERED.code.map((line) => quadruple(line).join(" ")));
    const last = recordBackpatch().at(-1)!.frame.output!.lines;
    expect(last).toEqual(translateIf(CONDITION, BODY));
  });
});
