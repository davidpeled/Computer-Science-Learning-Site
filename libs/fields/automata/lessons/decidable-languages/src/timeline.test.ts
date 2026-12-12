import { describe, expect, it } from "vitest";
import { arrowsOfShape, arrowsOfTuring, checkAutomatonFrame, runTuring, sortArrows, symbols } from "@cs/automata-shared";
import { DECIDE_SOURCE, DOVETAIL_SOURCE, SEARCH_SOURCE } from "./source";
import { DECIDER, DECIDER_SHAPE, NO_ONE, SEARCHER, SEARCHER_SHAPE, SYMBOL_ORDER } from "./machines";
import { BLANK_MOVES, dovetail, recordDecider, recordDovetail, recordSearcher } from "./timeline";

function strings(max: number): string[] {
  const all = [""];
  for (let length = 1; length <= max; length++) for (let n = 0; n < 2 ** length; n++) all.push(n.toString(2).padStart(length, "0"));
  return all;
}

describe("the machines", () => {
  it("the searcher recognizes strings with a 1, and runs forever on the others", () => {
    for (const input of strings(8)) expect(runTuring(SEARCHER, symbols(input), 300).outcome, input).toBe(input.includes("1") ? "accept" : "running");
  });

  it("the decider decides the same language: it always stops", () => {
    for (const input of strings(8)) expect(runTuring(DECIDER, symbols(input)).outcome, input).toBe(input.includes("1") ? "accept" : "reject");
  });

  it("the complement's recognizer accepts exactly the strings with no 1", () => {
    for (const input of strings(8)) expect(runTuring(NO_ONE, symbols(input), 300).outcome, input).toBe(input.includes("1") ? "running" : "accept");
  });

  it("are drawn with exactly their own arrows", () => {
    expect(arrowsOfShape(SEARCHER_SHAPE)).toEqual(sortArrows(arrowsOfTuring(SEARCHER, SYMBOL_ORDER)));
    expect(arrowsOfShape(DECIDER_SHAPE)).toEqual(sortArrows(arrowsOfTuring(DECIDER, SYMBOL_ORDER)));
  });
});

describe("dovetailing", () => {
  it("decides the language from the two recognizers", () => {
    for (const input of strings(8)) expect(dovetail(input).answer, input).toBe(input.includes("1"));
  });
});

describe("timelines", () => {
  const search = recordSearcher("000");
  const decide = recordDecider("000");
  const story = recordDovetail("000");

  it("the recognizer is cut off still running, the decider rejects, the dovetail answers", () => {
    expect(search).toHaveLength(1 + 3 + BLANK_MOVES);
    expect(search.at(-1)!.frame.result).toEqual({ accepted: false, text: "Still running" });
    expect(decide.at(-1)!.frame.result).toEqual({ accepted: false });
    expect(story.at(-1)!.frame.marks.decide).toBe("settled");
  });

  it("only mark what the machines have, and point at real lines", () => {
    const check = (source: string, steps: readonly { caption: string; line?: number | readonly number[] }[]) => {
      const lines = source.split("\n");
      for (const step of steps) {
        expect(step.caption.trim().length).toBeGreaterThan(10);
        for (const n of [step.line ?? []].flat()) expect(lines[n - 1]!.trim().length, `line ${n}`).toBeGreaterThan(0);
      }
    };
    for (const step of search) checkAutomatonFrame(SEARCHER_SHAPE, step.frame);
    for (const step of decide) checkAutomatonFrame(DECIDER_SHAPE, step.frame);
    check(SEARCH_SOURCE, search);
    check(DECIDE_SOURCE, decide);
    check(DOVETAIL_SOURCE, story);
    for (const step of story) {
      const ids = new Set([...step.frame.nodes.map((n) => n.id), ...step.frame.edges.map((e) => e.id)]);
      for (const id of [...Object.keys(step.frame.marks), ...(step.frame.hidden ?? [])]) expect(ids.has(id), id).toBe(true);
      if (step.frame.message) expect(ids.has(step.frame.message.edge)).toBe(true);
    }
  });
});
