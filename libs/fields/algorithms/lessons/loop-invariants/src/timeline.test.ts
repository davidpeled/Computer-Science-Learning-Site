import ts from "typescript";
import { describe, expect, it } from "vitest";
import type { ArrayFrame } from "@cs/algorithms-shared";
import type { Timeline } from "@cs/visualization";
import { BUGGY_SOURCE, LARGEST_SOURCE, SEARCH_SOURCE } from "./source";
import { BAD_TARGET, LIST, LUCKY_TARGET, MISSING, PRICES, recordBuggy, recordLargest, recordSearch, SORTED } from "./timeline";

const compile = (source: string, name: string) => new Function(`${ts.transpile(source, { target: ts.ScriptTarget.ES2022 })}\nreturn ${name};`)();
const largest = compile(LARGEST_SOURCE, "largest") as (items: readonly number[]) => number;
const binarySearch = compile(SEARCH_SOURCE, "binarySearch") as (items: readonly number[], target: number) => number;
const buggy = compile(BUGGY_SOURCE, "firstAtLeast") as (items: readonly number[], target: number) => number;
const fixed = compile(BUGGY_SOURCE.replace("hi = mid - 1", "hi = mid"), "firstAtLeast") as typeof buggy;

const marked = (frame: ArrayFrame, mark: string) => frame.items.filter((item) => frame.marks[item.id] === mark).map((item) => item.value);
const fits = (timeline: Timeline<ArrayFrame>, source: string) => {
  const count = source.split("\n").length;
  for (const step of timeline) {
    expect(step.caption).not.toMatch(/undefined|NaN/);
    for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
    for (const pointer of step.frame.pointers) expect(pointer.index).toBeLessThan(step.frame.items.length);
  }
};

describe("the largest item", () => {
  it("matches the code on the page, and the invariant holds after every round", () => {
    for (const input of [LIST, [5], [1, 2, 3], [3, 2, 1], [4, 4]]) {
      const steps = recordLargest(input);
      expect(marked(steps.at(-1)!.frame, "settled")).toEqual([largest(input)]);
      for (const { frame } of steps.filter((step) => marked(step.frame, "focus").length === 0)) {
        expect(marked(frame, "settled")).toEqual([Math.max(...input.slice(0, frame.range![1] + 1))]);
      }
      fits(steps, LARGEST_SOURCE);
    }
  });
});

describe("binary search", () => {
  it("only ever calls items smaller or larger when they are", () => {
    for (const target of [MISSING, 1, 99, ...SORTED]) {
      const steps = recordSearch(SORTED, target);
      for (const { frame } of steps) {
        for (const value of marked(frame, "settled")) expect(value).toBeLessThan(target);
        for (const value of marked(frame, "accent")) expect(value).toBeGreaterThan(target);
      }
      fits(steps, SEARCH_SOURCE);
      expect(binarySearch(SORTED, target)).toBe(SORTED.indexOf(target as (typeof SORTED)[number]));
    }
  });

  it("ends with every item accounted for when the target is missing", () => {
    const { frame } = recordSearch().at(-1)!;
    expect(marked(frame, "settled").length + marked(frame, "accent").length).toBe(SORTED.length);
  });
});

describe("the wrong search", () => {
  it("is wrong for one target and right for another, as the lesson says", () => {
    expect(buggy(PRICES, BAD_TARGET)).toBe(15);
    expect(fixed(PRICES, BAD_TARGET)).toBe(21);
    expect(buggy(PRICES, LUCKY_TARGET)).toBe(fixed(PRICES, LUCKY_TARGET));
  });

  it("is right for every target once fixed", () => {
    for (let target = 0; target <= 52; target++) expect(fixed(PRICES, target)).toBe(PRICES.find((item) => item >= target));
  });

  it("shows the round that breaks the invariant, and what the code returns", () => {
    const steps = recordBuggy();
    expect(steps.filter((step) => step.caption.includes("the invariant breaks"))).toHaveLength(1);
    expect(marked(steps.at(-1)!.frame, "change")).toEqual([buggy(PRICES, BAD_TARGET)]);
    expect(marked(steps.at(-1)!.frame, "settled")).toEqual([fixed(PRICES, BAD_TARGET)]);
    fits(steps, BUGGY_SOURCE);
  });
});
