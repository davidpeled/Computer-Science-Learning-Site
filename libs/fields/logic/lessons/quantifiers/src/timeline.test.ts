import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTruthTableFrame } from "@cs/logic-shared";
import { FACTS, PULLS, REVIEWED, REVIEWERS, USERS } from "./lesson-data";
import { EVERY_SOURCE } from "./source";
import { counterexample, FACTS_TABLE, recordEvery, recordNested, REVIEW_TABLE, reviewed, type Facts } from "./timeline";

type Row = { name: string; admin: boolean; mfa: boolean };
const shownCheck = new Function(`${ts.transpile(EVERY_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn everyAdminHasMfa;`)() as (users: Row[]) => Row | null;
const rows = (facts: Facts): Row[] => USERS.map((name) => ({ name, ...facts[name] }));

/** Every one of the 256 ways to set Admin and Mfa for four users. */
function* allFacts(): Generator<Facts> {
  for (let bits = 0; bits < 256; bits++)
    yield Object.fromEntries(USERS.map((user, i) => [user, { admin: ((bits >> (2 * i)) & 1) === 1, mfa: ((bits >> (2 * i + 1)) & 1) === 1 }])) as Facts;
}

describe("∀x (Admin(x) → Mfa(x))", () => {
  it("finds the same counterexample as the code on the page, for every way to set the data", () => {
    for (const facts of allFacts()) {
      expect(shownCheck(rows(facts))?.name ?? null).toBe(counterexample(facts));
      for (const step of recordEvery(facts)) checkTruthTableFrame(FACTS_TABLE, step.frame);
    }
  });

  it("stops at Cy on the lesson's data", () => {
    const timeline = recordEvery();
    expect(counterexample(FACTS)).toBe("Cy");
    expect(timeline.at(-1)!.frame.verdict).toEqual({ holds: false, text: "False: Cy is a counterexample" });
    expect(timeline).toHaveLength(5);
    for (const step of timeline) expect(step.line).toBeDefined();
  });
});

describe("nested quantifiers", () => {
  it("make ∀x ∃y true and ∃y ∀x false on the review data", () => {
    expect(PULLS.every((x) => REVIEWERS.some((y) => reviewed(y, x)))).toBe(true);
    expect(REVIEWERS.some((y) => PULLS.every((x) => reviewed(y, x)))).toBe(false);
    for (const x of PULLS) expect(REVIEWED[x].length).toBeGreaterThan(0);
    const timeline = recordNested();
    for (const step of timeline) {
      checkTruthTableFrame(REVIEW_TABLE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN|did not review ,/);
    }
    expect(timeline).toHaveLength(1 + PULLS.length + 1 + REVIEWERS.length + 1);
  });
});
