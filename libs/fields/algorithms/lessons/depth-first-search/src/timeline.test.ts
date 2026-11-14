import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { LINES, record } from "./timeline";

describe("depth-first search timeline", () => {
  it("goes as deep as it can before backing up", () => {
    const last = record().at(-1)!.frame;
    expect(last.visited).toEqual(["a", "b", "d", "g", "e", "c", "f"]);
    expect(last.badges).toEqual({ a: "1", b: "2", d: "3", g: "4", e: "5", c: "6", f: "7" });
  });

  it("settles every node and ends with the path the search took in teal", () => {
    const last = record().at(-1)!.frame;
    expect(Object.values(last.marks).every((mark) => mark === "settled")).toBe(true);
    expect(Object.entries(last.edgeMarks).filter(([, mark]) => mark === "settled").map(([key]) => key).sort()).toEqual([
      "a-b", "b-d", "c-e", "c-f", "d-g", "e-g",
    ]);
  });

  it("points every step at a real line of the code shown beside it", () => {
    const count = SOURCE.split("\n").length;
    for (const line of Object.values(LINES).flat()) expect(line).toBeLessThanOrEqual(count);
    for (const step of record()) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
