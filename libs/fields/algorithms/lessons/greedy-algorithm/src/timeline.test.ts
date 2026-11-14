import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { LINES, record } from "./timeline";

describe("dijkstra timeline", () => {
  it("finds the cheapest distance to every node", () => {
    expect(record().at(-1)!.frame.badges).toEqual({ a: "0", b: "7", c: "9", d: "20", e: "18", f: "11" });
  });

  it("finishes every node and draws the cheapest routes in teal", () => {
    const last = record().at(-1)!.frame;
    expect(Object.values(last.marks).every((mark) => mark === "settled")).toBe(true);
    expect(last.visited).toEqual(["a", "b", "c", "f", "e", "d"]);
    expect(Object.entries(last.edgeMarks).filter(([, mark]) => mark === "settled").map(([key]) => key).sort()).toEqual(["a-b", "a-c", "c-d", "c-f", "f-e"]);
  });

  it("improves D's distance once: first through B, then through C", () => {
    const d = record().map((step) => step.frame.badges.d);
    expect(d.filter((value, i) => value !== d[i - 1])).toEqual(["∞", "22", "20"]);
  });

  it("points every step at a real line of the code shown beside it", () => {
    const count = SOURCE.split("\n").length;
    for (const line of Object.values(LINES).flat()) expect(line).toBeLessThanOrEqual(count);
    for (const step of record()) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
