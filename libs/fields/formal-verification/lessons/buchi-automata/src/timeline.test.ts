import { describe, expect, it } from "vitest";
import { checkAutomatonFrame } from "@cs/visualization";
import { explore } from "@cs/formal-verification-shared";
import { accepts, AGAIN, AGAIN_SHAPE, CHECK_SHAPE, findBrokenRun, findPath, isOpen, isServed, PRODUCT_EDGES, PRODUCT_STATES, PRODUCT } from "./machines";
import { SEARCH_SOURCE } from "./source";
import { recordCheck, recordWords, WORDS } from "./timeline";

describe("the automaton for a's without end", () => {
  it("accepts exactly the words whose repeating part has an a", () => {
    const words = ["a", "b", "ab", "ba", "bb", "aab", "bbb"];
    for (const stem of ["", ...words]) for (const loop of words) expect(accepts([...stem], [...loop])).toBe(loop.includes("a"));
    expect(WORDS.map(({ stem, loop }) => accepts(stem, loop))).toEqual([true, false]);
  });

  it("is the machine in the picture", () => {
    for (const { from, to, label } of AGAIN_SHAPE.transitions) for (const letter of label.split(", ")) expect(AGAIN.next(from, letter)).toBe(to);
  });
});

describe("the check", () => {
  const { wayIn, circle } = findBrokenRun(PRODUCT_EDGES, PRODUCT_STATES, "I0")!;

  it("finds a run on which an open request is never served", () => {
    expect(wayIn[0]!.from).toBe("I0");
    expect(circle[0]!.from).toBe(circle.at(-1)!.to);
    expect(circle.some((edge) => isServed(edge.to[0]!))).toBe(false);
    expect(circle.every((edge) => isOpen(edge.to[0]!))).toBe(true);
  });

  it("finds none once retrying stops", () => {
    const edges = PRODUCT_EDGES.filter((edge) => edge.label !== "retry");
    expect(findBrokenRun(edges, PRODUCT_STATES, "I0")).toBeNull();
  });

  it("agrees with the function on the page", () => {
    const { states } = explore(PRODUCT);
    const moves = (key: string) => PRODUCT_EDGES.filter((edge) => edge.from === key).map((edge) => edge.to);
    const shown = new Function("reachableFrom", "findPath", `${SEARCH_SOURCE}\nreturn findBrokenRun;`)(
      () => states.keys(),
      (from: string, to: string) => findPath(from, to, PRODUCT_EDGES),
    ) as (start: string, moves: unknown, accepting: (key: string) => boolean) => unknown;
    expect(shown("I0", moves, (key) => key.endsWith("1"))).toEqual({ wayIn, circle });
  });
});

describe("the players", () => {
  it("fit the pictures and point at real lines", () => {
    for (const [shape, steps] of [
      [AGAIN_SHAPE, recordWords()],
      [CHECK_SHAPE, recordCheck()],
    ] as const) {
      for (const step of steps) {
        checkAutomatonFrame(shape, step.frame);
        expect(step.caption).not.toMatch(/undefined|NaN/);
        for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(SEARCH_SOURCE.split("\n").length);
      }
    }
  });
});
