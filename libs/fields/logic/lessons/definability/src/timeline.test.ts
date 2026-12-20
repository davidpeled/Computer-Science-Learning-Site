import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTruthTableFrame } from "@cs/logic-shared";
import { DEFINITIONS, definedSet } from "./formulas";
import { EDGES, MIRROR, TARGET, VERTICES, type Vertex } from "./lesson-data";
import { SYMMETRY_SOURCE } from "./source";
import { DEFINABILITY_TABLE, isAutomorphism, preserved, recordDefinability } from "./timeline";

type Graph = { edges: [string, string][]; adjacent: (a: string, b: string) => boolean };
const shown = new Function(`${ts.transpile(SYMMETRY_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn { isAutomorphism, preservedBy };`)() as {
  isAutomorphism: (g: Graph, sigma: Record<string, string>) => boolean;
  preservedBy: (set: Set<string>, sigma: Record<string, string>) => boolean;
};
const graph: Graph = { edges: EDGES, adjacent: (u, v) => EDGES.some(([a, b]) => (a === u && b === v) || (a === v && b === u)) };

/** Every subset of the vertices. */
const subsets = (): Vertex[][] => Array.from({ length: 2 ** VERTICES.length }, (_, bits) => VERTICES.filter((_, i) => (bits >> i) & 1));

describe("definability on the path", () => {
  it("the formulas define the ends, their neighbours and the middle", () => {
    expect(DEFINITIONS.map((d) => definedSet(d.formula))).toEqual([["a", "e"], ["b", "d"], ["c"]]);
  });

  it("the code on the page agrees with the lesson on the symmetry and on every subset", () => {
    expect(shown.isAutomorphism(graph, MIRROR)).toBe(true);
    expect(isAutomorphism(MIRROR)).toBe(true);
    const shift = { a: "b", b: "c", c: "d", d: "e", e: "a" } as Record<Vertex, Vertex>;
    expect(shown.isAutomorphism(graph, shift)).toBe(false);
    expect(isAutomorphism(shift)).toBe(false);
    for (const set of subsets()) expect(shown.preservedBy(new Set(set), MIRROR)).toBe(preserved(set, MIRROR));
    for (const d of DEFINITIONS) expect(preserved(definedSet(d.formula), MIRROR)).toBe(true);
    expect(preserved(TARGET, MIRROR)).toBe(false);
  });

  it("the player fits the table and ends on the verdict", () => {
    const timeline = recordDefinability(TARGET);
    expect(timeline).toHaveLength(1 + DEFINITIONS.length + 3);
    for (const step of timeline) checkTruthTableFrame(DEFINABILITY_TABLE, step.frame);
    expect(timeline.at(-1)!.frame.verdict).toEqual({ holds: false, text: "{a} is not definable" });
  });
});
