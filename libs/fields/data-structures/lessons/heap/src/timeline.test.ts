import { describe, expect, it } from "vitest";
import { nodeMap, type TreeFrame } from "@cs/data-structures-shared";
import { SOURCE } from "./source";
import { built, CAPACITY, parentOf, POPS, PUSHES, recordPop, recordPush, SLOTS, slotId } from "./timeline";

/** The values of a frame in array order, read back from what the page draws. */
const arrayOf = (frame: TreeFrame) => frame.visited.map((id) => Number(frame.labels![id]));

const isHeap = (items: readonly number[]) => items.every((value, i) => i === 0 || items[parentOf(i)]! <= value);

describe("heap slots", () => {
  it("put the children of slot i at 2i + 1 and 2i + 2", () => {
    const nodes = nodeMap(SLOTS);
    expect(SLOTS.nodes).toHaveLength(CAPACITY);
    for (let i = 0; i < CAPACITY; i++) {
      const kids = nodes.get(slotId(i))!.children.filter(Boolean);
      expect(kids).toEqual([2 * i + 1, 2 * i + 2].filter((k) => k < CAPACITY).map(slotId));
    }
  });
});

describe("push timeline", () => {
  const steps = recordPush();

  it("ends with every pushed value in a valid heap, the smallest on top", () => {
    const last = arrayOf(steps.at(-1)!.frame);
    expect(last).toEqual(built());
    expect([...last].sort()).toEqual([...PUSHES].sort());
    expect(isHeap(last)).toBe(true);
    expect(last[0]).toBe(Math.min(...PUSHES));
  });

  it("draws a complete tree in every step: the filled places are exactly the first slots", () => {
    for (const { frame } of steps) {
      const count = frame.visited.length;
      expect(frame.visited).toEqual(Array.from({ length: count }, (_, i) => slotId(i)));
      expect([...frame.hidden].sort()).toEqual(SLOTS.nodes.map((node) => node.id).filter((id) => !frame.visited.includes(id)).sort());
      expect(Object.keys(frame.labels!).sort()).toEqual([...frame.visited].sort());
    }
  });

  it("agrees with the lesson's text about the finished array", () => {
    expect(built()).toEqual([1, 5, 3, 9, 8, 7, 6]);
  });

  it("lets the last value, 1, climb all the way to the root", () => {
    expect(steps.some((step) => step.caption.startsWith("1 has reached the root"))).toBe(true);
  });
});

describe("pop timeline", () => {
  const steps = recordPop();

  it("takes out the smallest values in order and leaves a valid heap", () => {
    const sorted = [...PUSHES].sort((a, b) => a - b);
    const last = arrayOf(steps.at(-1)!.frame);
    expect(last).toHaveLength(PUSHES.length - POPS);
    expect(isHeap(last)).toBe(true);
    expect([...last].sort((a, b) => a - b)).toEqual(sorted.slice(POPS));
    expect(steps.at(-1)!.caption).toContain(`Popped ${sorted.slice(0, POPS).join(", then ")}`);
  });

  it("hands out every value in sorted order when popped until empty (heapsort)", () => {
    for (const values of [[...PUSHES], [4, 4, 1, 3], [2], [7, 6, 5, 4, 3, 2, 1]]) {
      const all = recordPop(built(values), values.length);
      const popped = all.filter((step) => step.caption.startsWith("Pop.")).map((step) => Number(step.frame.labels!.s0));
      expect(popped).toEqual([...values].sort((a, b) => a - b));
    }
  });
});

describe("both timelines", () => {
  it("mark and label only places that exist, with short labels, and point at real lines", () => {
    const count = SOURCE.split("\n").length;
    const ids = new Set(SLOTS.nodes.map((node) => node.id));
    for (const step of [...recordPush(), ...recordPop()]) {
      for (const id of [...Object.keys(step.frame.marks), ...Object.keys(step.frame.labels ?? {})]) expect(ids.has(id)).toBe(true);
      for (const label of Object.values(step.frame.labels ?? {})) expect(label.length).toBeLessThanOrEqual(3);
      for (const id of Object.keys(step.frame.marks)) expect(step.frame.hidden).not.toContain(id);
      const lines = [step.line ?? []].flat();
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) expect(line).toBeLessThanOrEqual(count);
    }
  });
});
