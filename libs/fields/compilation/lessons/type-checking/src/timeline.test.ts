import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame, checkTypes, parseAssignment, type Expr } from "@cs/compilation-shared";
import { runScopes } from "./scopes";
import { CHECK_SOURCE, SCOPE_SOURCE } from "./source";
import { BLOCKS, NARROW, recordCheck, recordScopes, SCOPE_SHAPE, WIDEN } from "./timeline";

/** Runs the checker shown on the page, recording the nodes it widens and the error it reports. */
function shownCheck(text: string, symbols: Record<string, string>) {
  const widened: string[] = [];
  const run = new Function("widen", "fail", `${ts.transpile(CHECK_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn checkAssign;`)(
    (e: Expr) => widened.push(e.id),
    (message: string) => {
      throw new Error(message);
    },
  ) as (s: unknown, symbols: unknown) => void;
  try {
    run(parseAssignment(text), { lookup: (name: string) => symbols[name] });
    return { widened };
  } catch (error) {
    return { widened, error: (error as Error).message };
  }
}

describe("the code shown on the page", () => {
  it("widens the same nodes and rejects the same programs as the field's checker", () => {
    for (const { text, symbols } of [WIDEN, NARROW, { text: "x = y * 2", symbols: { x: "float" as const, y: "int" as const } }]) {
      const mine = checkTypes(parseAssignment(text), symbols);
      const theirs = shownCheck(text, symbols);
      expect(theirs.widened.sort()).toEqual([...mine.types].filter(([, t]) => t.widen).map(([id]) => id).sort());
      expect(Boolean(theirs.error)).toBe(Boolean(mine.error));
    }
  });

  it("finds the innermost declaration, as the lesson's scopes do", () => {
    const Scope = new Function(`${ts.transpile(SCOPE_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn Scope;`)() as new (outer: unknown) => { declare(n: string, t: string): void; lookup(n: string): string | undefined };
    const outer = new Scope(null);
    outer.declare("x", "int");
    const inner = new Scope(outer);
    inner.declare("x", "float");
    expect([inner.lookup("x"), outer.lookup("x")]).toEqual(["float", "int"]);
    expect(runScopes(BLOCKS).filter((e) => e.kind === "use").map((e) => e.type)).toEqual(["float", "int"]);
  });
});

describe("the players", () => {
  it("type every node and end on the right answer", () => {
    for (const ex of [WIDEN, NARROW]) {
      const ids = new Set(ex.tree.nodes.map((n) => n.id));
      const timeline = recordCheck(ex);
      for (const step of timeline) {
        for (const id of [...Object.keys(step.frame.marks), ...Object.keys(step.frame.badges)]) expect(ids.has(id)).toBe(true);
        expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
      }
    }
    expect(recordCheck(WIDEN).at(-1)!.caption).toMatch(/well typed/);
    expect(recordCheck(NARROW).at(-1)!.caption).toMatch(/type error/);
  });

  it("fit the scopes trace on every step", () => {
    for (const step of recordScopes()) checkTraceFrame(SCOPE_SHAPE, step.frame);
    expect(recordScopes().at(-1)!.frame.output!.lines).toEqual(["x → float, from block 2", "x → int, from block 1"]);
  });
});
