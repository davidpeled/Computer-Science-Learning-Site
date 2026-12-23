import ts from "typescript";
import { describe, expect, it } from "vitest";
import { arrowsOf, checkAutomatonFrame, runDfa, sortArrows, symbols, type AutomatonFrame, type AutomatonShape, type Dfa } from "@cs/automata-shared";
import type { Timeline } from "@cs/visualization";
import { CHECK_SHAPE, ENDS, EVEN, FIXED_WORKER, MONITOR, pairId, SHAPE, WORKER, workerId } from "./machines";
import { findViolation, key, product, type Accepts } from "./product";
import { CHECK_SOURCE, PRODUCT_SOURCE } from "./source";
import { both, recordCheck, recordProduct, recordRun } from "./timeline";

const compile = (source: string, name: string) => new Function("key", `${ts.transpile(source, { target: ts.ScriptTarget.ES2022 })}\nreturn ${name};`)(key);
const shownProduct = compile(PRODUCT_SOURCE, "product") as (a: Dfa, b: Dfa, accepts: Accepts) => Dfa;
const shownCheck = compile(CHECK_SOURCE, "findViolation") as (system: Dfa, monitor: Dfa) => string[] | null;

const words = (max: number) => Array.from({ length: max + 1 }, (_, n) => Array.from({ length: 2 ** n }, (_, i) => (n === 0 ? "" : i.toString(2).padStart(n, "0").replace(/0/g, "a").replace(/1/g, "b")))).flat();

const fits = (shape: AutomatonShape, timeline: Timeline<AutomatonFrame>, source = "") => {
  const lines = source.split("\n");
  for (const step of timeline) {
    checkAutomatonFrame(shape, step.frame);
    expect(step.caption).not.toMatch(/undefined/);
    for (const n of [step.line ?? []].flat()) expect(lines[n - 1]!.trim().length).toBeGreaterThan(0);
  }
};

describe("the product", () => {
  it("accepts what the two machines say, for every way of combining them", () => {
    for (const accepts of [both, (a, b) => a || b, (a, b) => a && !b, (a, b) => a !== b] as Accepts[]) {
      const machine = product(EVEN, ENDS, accepts);
      expect(shownProduct(EVEN, ENDS, accepts)).toEqual(machine);
      for (const word of words(7)) {
        const [a, b] = [runDfa(EVEN, symbols(word)).accepted, runDfa(ENDS, symbols(word)).accepted];
        expect(runDfa(machine, symbols(word)).accepted, word).toBe(accepts(a, b));
      }
    }
  });

  it("is drawn, next to its two machines", () => {
    const joint = product(EVEN, ENDS, both);
    const drawn = SHAPE.transitions.map(({ from, to, label }) => ({ from, to, label }));
    expect(sortArrows(drawn)).toEqual(sortArrows([EVEN, ENDS, joint].flatMap(arrowsOf)));
    expect(SHAPE.states.filter((s) => s.accept).map((s) => s.id).sort()).toEqual([...EVEN.accept, ...ENDS.accept, ...joint.accept].sort());
  });

  it("fills the players", () => {
    const build = recordProduct();
    expect(build.at(-1)!.frame.hidden).toEqual([]);
    fits(SHAPE, build, PRODUCT_SOURCE);
    for (const word of ["abab", "ab", "b", ""]) {
      const run = recordRun(word);
      fits(SHAPE, run);
      expect(run.at(-1)!.frame.result?.accepted).toBe(runDfa(product(EVEN, ENDS, both), symbols(word)).accepted);
    }
  });
});

describe("the check", () => {
  it("finds the double lock, and nothing once the retry is fixed", () => {
    expect(findViolation(WORKER, MONITOR)).toEqual(["l", "l"]);
    expect(findViolation(FIXED_WORKER, MONITOR)).toBeNull();
    for (const worker of [WORKER, FIXED_WORKER]) expect(shownCheck(worker, MONITOR)).toEqual(findViolation(worker, MONITOR));
  });

  it("is drawn: the worker, the monitor, and the pairs the search reached", () => {
    const steps = recordCheck();
    fits(CHECK_SHAPE, steps, CHECK_SOURCE);
    expect(steps.at(-1)!.frame.hidden).toEqual([]);
    const drawn = CHECK_SHAPE.transitions.map(({ from, to, label }) => ({ from, to, label }));
    const reached: { from: string; to: string; label: string }[] = [];
    findViolation(WORKER, MONITOR, (event) => event.kind === "move" && reached.push({ from: pairId(key(event.from)), to: pairId(key(event.to)), label: event.event }));
    const worker = arrowsOf(WORKER).map((a) => ({ ...a, from: workerId(a.from), to: workerId(a.to) }));
    expect(sortArrows(drawn)).toEqual(sortArrows([...worker, ...arrowsOf(MONITOR), ...reached]));
  });
});
