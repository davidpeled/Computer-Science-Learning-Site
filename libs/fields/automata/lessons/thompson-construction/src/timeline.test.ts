import { describe, expect, it } from "vitest";
import { arrowsOf, arrowsOfShape, checkAutomatonFrame, runNfa, sortArrows, symbols } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { NFA, REGEX, SHAPE, recordBuild, recordRun } from "./timeline";

const lines = SOURCE.split("\n");
const build = recordBuild();
const run = recordRun("ab");
const words = (max: number): string[] => {
  const out = [""];
  for (let n = 1; n <= max; n++) for (let i = 0; i < 2 ** n; i++) out.push(i.toString(2).padStart(n, "0").replace(/0/g, "a").replace(/1/g, "b"));
  return out;
};

describe("Thompson's construction", () => {
  it("builds an NFA that matches exactly what the regex matches", () => {
    const regex = new RegExp(`^${REGEX}$`);
    for (const word of words(9)) expect(runNfa(NFA, symbols(word)).accepted, word).toBe(regex.test(word));
  });

  it("is drawn with exactly the arrows the code adds", () => {
    expect(arrowsOfShape(SHAPE)).toEqual(sortArrows(arrowsOf(NFA)));
    expect(SHAPE.states.find((s) => s.start)!.id).toBe(NFA.start);
    expect(SHAPE.states.filter((s) => s.accept).map((s) => s.id)).toEqual(NFA.accept);
  });

  it("shows the code that runs", () => {
    expect(SOURCE).toContain('const nfa = concat(star(union(symbol("a"), symbol("b"))), symbol("b"));');
  });
});

describe("Thompson steps", () => {
  it("add one piece a step, then run the result", () => {
    expect(build).toHaveLength(8);
    expect(build[0]!.frame.hidden).toHaveLength(SHAPE.states.length + SHAPE.transitions.length);
    expect(build.at(-1)!.frame.hidden).toEqual([]);
    expect(run).toHaveLength(4);
    expect(run.at(-1)!.frame.result).toEqual({ accepted: true });
  });

  it("only mark what the picture has, and point at real lines", () => {
    for (const step of [...build, ...run]) {
      checkAutomatonFrame(SHAPE, step.frame);
      for (const n of [step.line ?? []].flat()) expect(lines[n - 1]!.trim().length, `line ${n}`).toBeGreaterThan(0);
    }
  });
});
