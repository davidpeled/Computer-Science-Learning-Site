import { describe, expect, it } from "vitest";
import { BISECT_SOURCE, SEARCH_SOURCE } from "./source";
import { BISECT_LINES, COMMIT_COUNT, FIRST_BAD, recordBisect, recordSearch, SAMPLE, SEARCH_LINES, TARGET } from "./timeline";

/** Every named line must exist, be named for every key, and contain the code it stands for. */
function expectLines(source: string, lines: Record<string, number>, expected: Record<string, string>) {
  expect(Object.keys(lines).sort()).toEqual(Object.keys(expected).sort());
  const text = source.split("\n");
  for (const [name, line] of Object.entries(lines)) expect(text[line - 1], name).toContain(expected[name]!);
}

const settledValues = (steps: ReturnType<typeof recordBisect>) => {
  const { frame } = steps.at(-1)!;
  return frame.items.filter((item) => frame.marks[item.id] === "settled").map((item) => item.value);
};

describe("binary search: git bisect timeline", () => {
  it("finds the first bad commit", () => {
    expect(settledValues(recordBisect())).toEqual([FIRST_BAD]);
  });

  it("finds it wherever it is, including the first and last candidates", () => {
    for (const bad of [2, 3, 8, 15, COMMIT_COUNT]) expect(settledValues(recordBisect(COMMIT_COUNT, bad))).toEqual([bad]);
  });

  it("tests no more than log2(n) commits", () => {
    const tests = recordBisect().filter((step) => Object.values(step.frame.marks).includes("focus")).length;
    expect(tests).toBeGreaterThan(0);
    expect(tests).toBeLessThanOrEqual(Math.ceil(Math.log2(COMMIT_COUNT)));
  });

  it("rejects a first bad commit that cannot exist", () => {
    for (const bad of [1, 0, COMMIT_COUNT + 1, 2.5]) expect(() => recordBisect(COMMIT_COUNT, bad)).toThrow(RangeError);
  });

  it("points every step at the line of the code it describes", () => {
    expectLines(BISECT_SOURCE, BISECT_LINES, {
      hi: "let hi",
      mid: "const mid",
      bad: "hi = mid",
      good: "lo = mid + 1",
      done: "return commits[lo]",
    });
    const count = BISECT_SOURCE.split("\n").length;
    for (const step of recordBisect()) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});

describe("binary search: sorted array timeline", () => {
  it("finds the target", () => {
    const { frame } = recordSearch().at(-1)!;
    const found = frame.items.find((item) => frame.marks[item.id] === "settled");
    expect(found?.value).toBe(TARGET);
  });

  it("ends with nothing settled and an empty range when the target is missing", () => {
    const { frame } = recordSearch(SAMPLE, 50).at(-1)!;
    expect(Object.values(frame.marks)).not.toContain("settled");
    expect(frame.range![0]).toBeGreaterThan(frame.range![1]);
  });

  it("finds every item of the sample", () => {
    for (const target of SAMPLE) {
      const { frame } = recordSearch(SAMPLE, target).at(-1)!;
      expect(frame.items.find((item) => frame.marks[item.id] === "settled")?.value).toBe(target);
    }
  });

  it("points every step at the line of the code it describes", () => {
    expectLines(SEARCH_SOURCE, SEARCH_LINES, {
      hi: "let hi",
      mid: "const mid",
      found: "=== target",
      right: "lo = mid + 1",
      left: "hi = mid - 1",
      missing: "return -1",
    });
    const count = SEARCH_SOURCE.split("\n").length;
    for (const step of recordSearch()) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
