import { describe, expect, it } from "vitest";
import { checkAutomatonFrame, checkTraceFrame } from "@cs/visualization";
import { countOf, Diagrams, lookUp, pairsDiagram, sizeOf, type Bdd } from "./bdd";
import { MAKE_SOURCE, REACH_SOURCE } from "./source";
import { DOOR_SHAPE, exploreSwitches, FULL, opens, recordRounds, recordShrink, REDUCED, ROUNDS_SHAPE, SHARED_C01, SHARED_C10, SWITCHES, WITHOUT_C11 } from "./timeline";

const bits = (row: number, count: number) => Array.from({ length: count }, (_, i) => Boolean((row >> i) & 1));

function door() {
  const d = new Diagrams();
  return d.or(d.and(d.variable(0), d.variable(1)), d.variable(2));
}

describe("the door", () => {
  it("gives the right answer in every picture on the way", () => {
    for (const tree of [FULL, WITHOUT_C11, SHARED_C10, SHARED_C01, REDUCED]) {
      for (let row = 0; row < 8; row++) {
        const [a, b, c] = bits(row, 3) as [boolean, boolean, boolean];
        let at = "a";
        while (tree[at]) at = tree[at]![{ a, b, c }[at[0]!] ? 1 : 0];
        expect(at).toBe(opens(a, b, c) ? "yes" : "no");
        expect(lookUp(door(), [a, b, c])).toBe(opens(a, b, c));
      }
    }
  });

  it("ends as the diagram the real construction builds", () => {
    expect(sizeOf(door())).toBe(Object.keys(REDUCED).length);
  });

  it("is also what makeNode on the page builds, once and not twice", () => {
    const makeNode = new Function(`${MAKE_SOURCE}\nreturn makeNode;`)() as (variable: string, low: unknown, high: unknown) => unknown;
    const [no, yes] = [{ id: 0 }, { id: 1 }];
    const c = () => makeNode("c", no, yes);
    expect(c()).toBe(c());
    expect(makeNode("b", c(), c())).toBe(c());
    expect(makeNode("a", makeNode("b", c(), c()), makeNode("b", c(), makeNode("c", yes, yes)))).toMatchObject({ variable: "a", low: { variable: "c" }, high: { variable: "b", high: yes } });
  });
});

describe("the switches", () => {
  it("reach the sets a plain search over states reaches", () => {
    let seen = new Set([0]);
    for (const round of exploreSwitches()) {
      expect(round.states).toBe(seen.size);
      seen = new Set([...seen].flatMap((state) => [state, ...Array.from({ length: SWITCHES }, (_, i) => state ^ (1 << i))]));
    }
    expect(seen.size).toBe(1024);
  });

  it("are explored by the loop on the page too", () => {
    const d = new Diagrams();
    const reachable = new Function("or", `${REACH_SOURCE}\nreturn reachable;`)(d.or) as (start: Bdd, step: (set: Bdd) => Bdd) => Bdd;
    const off = [3, 2, 1, 0].reduce((all, level) => d.node(level, all, d.no), d.yes);
    const step = (set: Bdd) => [0, 1, 2, 3].reduce((all, level) => d.or(all, d.flip(set, level)), d.no);
    expect(reachable(off, step)).toBe(d.yes);
    expect(countOf(off, 4)).toBe(1);
  });
});

describe("the order", () => {
  it("makes the difference between 2n and 2^(n+1) - 2 nodes, for the same function", () => {
    for (let n = 1; n <= 8; n++) {
      expect(sizeOf(pairsDiagram(n, "together"))).toBe(2 * n);
      expect(sizeOf(pairsDiagram(n, "apart"))).toBe(2 ** (n + 1) - 2);
      expect(countOf(pairsDiagram(n, "together"), 2 * n)).toBe(countOf(pairsDiagram(n, "apart"), 2 * n));
    }
  });
});

describe("the players", () => {
  it("fit their renderers and point at real lines", () => {
    for (const step of recordShrink()) {
      checkAutomatonFrame(DOOR_SHAPE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN/);
    }
    for (const step of recordRounds()) {
      checkTraceFrame(ROUNDS_SHAPE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN/);
      expect(step.line).toBeLessThanOrEqual(REACH_SOURCE.split("\n").length);
    }
  });
});
