import { describe, expect, it } from "vitest";
import { HashMap, bucketOf } from "./hash-map";
import { SOURCE } from "./source";
import { record } from "./timeline";

const lines = SOURCE.split("\n");
const timeline = record();

describe("hash map code", () => {
  it("stores, reads and overwrites by key", () => {
    const map = new HashMap<number>();
    map.set("cat", 3);
    map.set("dog", 7);
    map.set("eve", 9);
    expect([map.get("cat"), map.get("dog"), map.get("eve"), map.get("zzz")]).toEqual([3, 7, 9, undefined]);
    map.set("cat", 4);
    expect(map.get("cat")).toBe(4);
  });

  it("matches the buckets the animation shows", () => {
    expect(bucketOf("cat")).toBe(2);
    expect(bucketOf("dog")).toBe(0);
    expect(bucketOf("eve")).toBe(0);
    const map = new HashMap<number>();
    for (const [k, v] of [["cat", 3], ["dog", 7], ["eve", 9]] as const) map.set(k, v);
    expect(map.buckets[0]!.map(([k]) => k)).toEqual(["dog", "eve"]);
  });

  it("the displayed source has the same hash as the tested one", () => {
    expect(SOURCE).toContain("hash * 31 + ch.charCodeAt(0)) >>> 0");
    expect(SOURCE).toContain("[[], [], [], []]");
  });
});

describe("hash map scenario", () => {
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
});
