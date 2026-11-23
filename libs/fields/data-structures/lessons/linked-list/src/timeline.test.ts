import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { record } from "./timeline";

const lines = SOURCE.split("\n");
const timeline = record();

describe("linked list scenario", () => {
  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at real, non-blank lines of the source", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect(lines[n - 1]!.trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("only marks nodes and edges that exist", () => {
    const ids = new Set([...timeline[0]!.frame.nodes.map((n) => n.id), ...timeline[0]!.frame.edges.map((e) => e.id)]);
    for (const step of timeline) for (const id of Object.keys(step.frame.marks)) expect(ids.has(id), id).toBe(true);
  });

  it("ends with B removed and X in the list", () => {
    const last = timeline.at(-1)!.frame;
    expect(last.hidden).toContain("b");
    expect(last.hidden).not.toContain("x");
    expect(last.marks["x-c"]).toBe("settled");
  });
});
