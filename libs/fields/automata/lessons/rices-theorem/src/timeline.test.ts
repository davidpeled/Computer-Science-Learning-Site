import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { QUESTIONS } from "./questions";
import { recordProof } from "./timeline";

const lines = SOURCE.split("\n");

describe("the proof", () => {
  const timeline = recordProof();

  it("only marks parts of the diagram, and points at real lines", () => {
    for (const step of timeline) {
      const ids = new Set([...step.frame.nodes.map((n) => n.id), ...step.frame.edges.map((e) => e.id)]);
      for (const id of [...Object.keys(step.frame.marks), ...(step.frame.hidden ?? [])]) expect(ids.has(id), id).toBe(true);
      if (step.frame.message) {
        expect(ids.has(step.frame.message.edge)).toBe(true);
        expect(step.frame.hidden ?? []).not.toContain(step.frame.message.edge);
      }
      expect(step.caption.trim().length).toBeGreaterThan(10);
      for (const n of [step.line ?? []].flat()) expect(lines[n - 1]!.trim().length, `line ${n}`).toBeGreaterThan(0);
    }
  });

  it("follows both cases and ends on the theorem", () => {
    expect(timeline.filter((s) => s.frame.message?.reverse).map((s) => s.frame.message!.label)).toEqual(["true", "false"]);
    expect(timeline.at(-1)!.caption).toContain("Rice's theorem");
  });
});

describe("the quiz", () => {
  it("has questions on both sides, each with a reason", () => {
    expect(QUESTIONS.some((q) => q.decidable)).toBe(true);
    expect(QUESTIONS.some((q) => !q.decidable)).toBe(true);
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(QUESTIONS.length);
    for (const q of QUESTIONS) expect(q.why.length).toBeGreaterThan(40);
  });
});
