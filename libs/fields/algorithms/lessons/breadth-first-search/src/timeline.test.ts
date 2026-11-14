import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { LINES, record } from "./timeline";

describe("breadth-first search timeline", () => {
  it("explores level by level and reports the fewest roads to every node", () => {
    const last = record().at(-1)!.frame;
    expect(last.badges).toEqual({ a: "0", b: "1", c: "1", d: "2", e: "2", f: "2", g: "3" });
    expect(last.visited).toEqual(["a", "b", "c", "d", "e", "f", "g"]);
  });

  it("settles every node and draws the fewest-roads tree in teal", () => {
    const last = record().at(-1)!.frame;
    expect(Object.values(last.marks).every((mark) => mark === "settled")).toBe(true);
    expect(Object.entries(last.edgeMarks).filter(([, mark]) => mark === "settled").map(([key]) => key).sort()).toEqual([
      "a-b", "a-c", "b-d", "b-e", "c-f", "d-g",
    ]);
  });

  it("points every step at a real line of the code shown beside it", () => {
    const count = SOURCE.split("\n").length;
    for (const line of Object.values(LINES).flat()) expect(line).toBeLessThanOrEqual(count);
    for (const step of record()) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
