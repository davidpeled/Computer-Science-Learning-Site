import ts from "typescript";
import { describe, expect, it } from "vitest";
import { FROM, TO } from "./lesson-data";
import { REACH_SOURCE } from "./source";
import { asGraph, closure, NETWORK, recordReach, type Graph } from "./timeline";

const reachable = new Function(`${ts.transpile(REACH_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn reachable;`)() as (g: Graph, a: string, b: string) => boolean;

/** The second-order definition, checked literally: every subset X of the vertices. */
function everyClosedSetHolds(a: string, b: string): boolean {
  const ids = NETWORK.nodes.map((n) => n.id);
  for (let bits = 0; bits < 2 ** ids.length; bits++) {
    const X = new Set(ids.filter((_, i) => (bits >> i) & 1));
    const closed = NETWORK.edges.every((e) => X.has(e.from) === X.has(e.to));
    if (X.has(a) && closed && !X.has(b)) return false;
  }
  return true;
}

describe("reachability", () => {
  it("the code on the page agrees with the second-order definition, for every pair", () => {
    for (const a of NETWORK.nodes) for (const b of NETWORK.nodes) expect(reachable(asGraph(NETWORK), a.id, b.id)).toBe(everyClosedSetHolds(a.id, b.id));
    expect(closure(NETWORK, FROM).order).toEqual(["a", "b", "c", "d"]);
  });

  it("the player ends with g outside X", () => {
    const keys = new Set(NETWORK.edges.map((e) => `${e.from}-${e.to}`));
    const timeline = recordReach(NETWORK, FROM, TO);
    expect(timeline).toHaveLength(1 + 4 + 1);
    for (const step of timeline) {
      for (const k of Object.keys(step.frame.edgeMarks)) expect(keys.has(k)).toBe(true);
      expect(step.line).toBeDefined();
    }
    expect(timeline.at(-1)!.frame.marks[TO]).toBe("change");
  });
});
