/** The structure: a path a – b – c – d – e, with E(x, y) for an edge. */
export const VERTICES = ["a", "b", "c", "d", "e"] as const;
export type Vertex = (typeof VERTICES)[number];
export const EDGES: [Vertex, Vertex][] = [
  ["a", "b"],
  ["b", "c"],
  ["c", "d"],
  ["d", "e"],
];

/** The path's symmetry: flip it end to end. */
export const MIRROR: Record<Vertex, Vertex> = { a: "e", b: "d", c: "c", d: "b", e: "a" };

/** The set the lesson asks about: can a formula single out a alone? */
export const TARGET: Vertex[] = ["a"];
