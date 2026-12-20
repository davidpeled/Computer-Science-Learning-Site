import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTruthTableFrame } from "@cs/logic-shared";
import { PARENT, PEOPLE, type Pair } from "./lesson-data";
import { LEAST_MODEL_SOURCE } from "./source";
import { ancestorTable, recordLeastModel, rounds } from "./timeline";

const ancestors = new Function(`${ts.transpile(LEAST_MODEL_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn ancestors;`)() as (parent: Pair[]) => Set<string>;

/** Ancestors the slow, obvious way: follow Parent links from each person. */
function reachable(parent: readonly Pair[]): Set<string> {
  const out = new Set<string>();
  for (const x of PEOPLE) {
    let frontier = parent.filter(([p]) => p === x).map(([, c]) => c);
    while (frontier.length) {
      for (const c of frontier) out.add(`${x}→${c}`);
      frontier = frontier.flatMap((c) => parent.filter(([p]) => p === c).map(([, d]) => d)).filter((d) => !out.has(`${x}→${d}`));
    }
  }
  return out;
}

describe("the least Herbrand model", () => {
  it("the code on the page computes the ancestors, as the lesson's rounds do", () => {
    const families: Pair[][] = [PARENT, [["ann", "bob"], ["ann", "cy"], ["cy", "dee"]], [], [["ann", "bob"], ["bob", "ann"]]];
    for (const parent of families) {
      const all = rounds(parent);
      const last = all.at(-1) ?? new Set();
      expect([...ancestors(parent)].sort()).toEqual([...last].sort());
      expect([...last].sort()).toEqual([...reachable(parent)].sort());
    }
    expect(rounds(PARENT).map((r) => r.size)).toEqual([3, 5, 6]);
  });

  it("the player fits the table", () => {
    const timeline = recordLeastModel(PARENT);
    expect(timeline).toHaveLength(1 + 3 + 1);
    for (const step of timeline) {
      checkTruthTableFrame(ancestorTable(3), step.frame);
      expect(step.line).toBeDefined();
    }
    expect(timeline.at(-1)!.frame.verdict?.text).toBe("Least Herbrand model: 6 Anc facts");
  });
});
