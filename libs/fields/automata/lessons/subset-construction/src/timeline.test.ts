import { describe, expect, it } from "vitest";
import { arrowsOf, checkAutomatonFrame, runDfa, runNfa, sortArrows, symbols } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { toDfa } from "./subset";
import { NAMES, NFA, SHAPE, recordConstruction } from "./timeline";

const lines = SOURCE.split("\n");
const steps = recordConstruction();
const words = (max: number): string[] => {
  const out = [""];
  for (let n = 1; n <= max; n++) for (let i = 0; i < 2 ** n; i++) out.push(i.toString(2).padStart(n, "0").replace(/0/g, "a").replace(/1/g, "b"));
  return out;
};

describe("the subset construction", () => {
  const dfa = toDfa(NFA);

  it("builds a DFA that accepts exactly what the NFA accepts", () => {
    for (const word of words(9)) expect(runDfa(dfa, symbols(word)).accepted, word).toBe(runNfa(NFA, symbols(word)).accepted);
  });

  it("is drawn: the NFA and the DFA it builds, under their names", () => {
    const named = arrowsOf(dfa).map((a) => ({ from: NAMES[a.from]!, to: NAMES[a.to]!, label: a.label }));
    const drawn = SHAPE.transitions.map((t) => ({ from: t.from, to: t.to, label: t.label }));
    expect(sortArrows(drawn)).toEqual(sortArrows([...arrowsOf(NFA), ...named]));
    expect(dfa.accept.map((s) => NAMES[s])).toEqual(SHAPE.states.filter((s) => s.accept && "ABC".includes(s.id)).map((s) => s.id));
  });
});

describe("the construction's steps", () => {
  it("start with the DFA hidden and end with all of it shown and finished", () => {
    expect(steps[0]!.frame.hidden).toContain("A");
    const last = steps.at(-1)!.frame;
    expect(last.hidden).toEqual([]);
    expect(last.marks).toEqual({ A: "settled", B: "settled", C: "settled" });
    expect(steps).toHaveLength(12);
  });

  it("only mark what the picture has, and point at real lines", () => {
    for (const step of steps) {
      checkAutomatonFrame(SHAPE, step.frame);
      for (const n of [step.line ?? []].flat()) expect(lines[n - 1]!.trim().length, `line ${n}`).toBeGreaterThan(0);
    }
  });
});
