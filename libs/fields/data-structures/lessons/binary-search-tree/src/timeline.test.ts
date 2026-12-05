import { describe, expect, it } from "vitest";
import { heightOf, nodeMap, type TreeFrame } from "@cs/data-structures-shared";
import { DELETE_SOURCE, SOURCE } from "./source";
import { BALANCED, DELETES, INSERTS, keysShown, recordDelete, recordInsert, recordSearch, SEARCHES, SHAPE, SORTED_CHAIN } from "./timeline";

const sorted = (keys: readonly number[]) => [...keys].sort((a, b) => a - b);

/** Every key on the left of a node is smaller and every key on the right is larger, using what the frame draws. */
function keepsTheRule(frame: TreeFrame): boolean {
  const nodes = nodeMap(SHAPE);
  const shown = (id: string) => Number(frame.labels?.[id] ?? nodes.get(id)!.label);
  const check = (id: string | null, lo: number, hi: number): boolean => {
    if (id === null || frame.hidden.includes(id)) return true;
    const key = shown(id);
    const [left = null, right = null] = nodes.get(id)!.children;
    return key > lo && key < hi && check(left, lo, key) && check(right, key, hi);
  };
  return check(SHAPE.nodes[0]!.id, -Infinity, Infinity);
}

const lineCheck = (source: string, steps: ReturnType<typeof recordSearch>) => {
  const count = source.split("\n").length;
  for (const step of steps) {
    const lines = [step.line ?? []].flat();
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) expect(line).toBeLessThanOrEqual(count);
  }
};

describe("binary search tree shapes", () => {
  it("builds a perfect tree from a good order and a chain from sorted keys", () => {
    expect(heightOf(BALANCED, BALANCED.nodes[0]!.id)).toBe(2);
    expect(heightOf(SORTED_CHAIN, SORTED_CHAIN.nodes[0]!.id)).toBe(6);
    expect(SHAPE.nodes.length).toBeLessThanOrEqual(11);
  });
});

describe("search timeline", () => {
  const steps = recordSearch();

  it("finds the key that is there and reports the one that is not", () => {
    expect(steps.some((step) => step.caption.includes(`${SEARCHES[0]}: found`))).toBe(true);
    expect(steps.at(-1)!.caption).toContain(`${SEARCHES[1]} is not in it`);
  });

  it("walks one path: each step goes one level down", () => {
    expect(steps.find((step) => step.caption.includes("found"))!.frame.visited).toEqual(["k8", "k4", "k6", "k5"]);
  });

  it("points at real lines", () => lineCheck(SOURCE, steps));
});

describe("insert timeline", () => {
  const steps = recordInsert();

  it("reveals one key per insert and keeps the strip sorted throughout", () => {
    for (const { frame } of steps) {
      expect(keysShown(frame)).toEqual(sorted(keysShown(frame)));
      expect(keepsTheRule(frame)).toBe(true);
    }
    expect(keysShown(steps.at(-1)!.frame)).toEqual(sorted(INSERTS));
  });

  it("points at real lines", () => lineCheck(SOURCE, steps));
});

describe("delete timeline", () => {
  const steps = recordDelete();

  it("keeps the search-tree rule after every step and ends with the right keys", () => {
    // The one exception is the moment the successor's key has been copied and not yet removed.
    for (const { frame, caption } of steps) expect(keepsTheRule(frame)).toBe(!caption.includes("in the tree twice"));
    expect(keysShown(steps.at(-1)!.frame)).toEqual(sorted(INSERTS.filter((key) => !(DELETES as readonly number[]).includes(key))));
  });

  it("covers the three cases: a leaf, one child, two children", () => {
    const text = steps.map((step) => step.caption).join("\n");
    expect(text).toMatch(/2 is a leaf/);
    expect(text).toMatch(/10 has only a right child, 11/);
    expect(text).toMatch(/8 has two children[\s\S]*That is 11/);
  });

  it("labels only places that exist, with short labels", () => {
    for (const { frame } of steps) {
      for (const [id, label] of Object.entries(frame.labels ?? {})) {
        expect(frame.hidden).not.toContain(id);
        expect(label.length).toBeLessThanOrEqual(3);
      }
    }
  });

  it("points at real lines", () => lineCheck(DELETE_SOURCE, steps));
});
