import { describe, expect, it } from "vitest";
import { automatonFrame, checkAutomatonFrame, defineAutomaton } from "./automaton-frame";
import { pumpParts } from "./pumping";

const NONE = defineAutomaton([], []);

describe("pumpParts", () => {
  it("repeats the pumped parts and brackets every copy, leaving out empty parts", () => {
    const parts = [
      { label: "u", length: 0 },
      { label: "v", length: 1, pumped: true },
      { label: "x", length: 2 },
      { label: "y", length: 1, pumped: true },
      { label: "z", length: 0 },
    ];
    expect(pumpParts("aabb", parts, 2)).toEqual({
      text: "aaabbb",
      groups: [
        { from: 0, to: 0, label: "v", mark: "focus" },
        { from: 1, to: 1, label: "v", mark: "focus" },
        { from: 2, to: 3, label: "x" },
        { from: 4, to: 4, label: "y", mark: "focus" },
        { from: 5, to: 5, label: "y", mark: "focus" },
      ],
    });
    expect(pumpParts("aabb", parts, 0).text).toBe("ab");
    expect(() => pumpParts("aabb", parts.slice(0, 3), 1)).toThrow(/cover 3/);
  });
});

describe("stack and chart frames", () => {
  it("accept a stack and a chart that fit, and refuse ones that do not", () => {
    checkAutomatonFrame(NONE, automatonFrame({ stack: { cells: ["$", "A"], marks: { 1: "change" } } }));
    checkAutomatonFrame(NONE, automatonFrame({ chart: { word: ["a", "b"], rows: [["A", "B"], ["S"]], marks: { "2:0": "settled" } } }));
    expect(() => checkAutomatonFrame(NONE, automatonFrame({ stack: { cells: ["$"], marks: { 1: "focus" } } }))).toThrow(/stack cell 1/);
    expect(() => checkAutomatonFrame(NONE, automatonFrame({ chart: { word: ["a", "b"], rows: [["A"]] } }))).toThrow(/row 1 must have 2/);
    expect(() => checkAutomatonFrame(NONE, automatonFrame({ chart: { word: ["a"], rows: [["A"]], marks: { "2:0": "focus" } } }))).toThrow(/"2:0"/);
  });
});
