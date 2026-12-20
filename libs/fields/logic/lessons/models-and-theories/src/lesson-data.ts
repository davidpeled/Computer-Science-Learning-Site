/** A finite graph as a structure: the domain is its vertices, E(x, y) holds when an edge joins x and y. */
export interface Structure {
  name: string;
  /** What it is, in a few words. */
  describe: string;
  vertices: string[];
  edges: [string, string][];
  /** Where each vertex is drawn, in percent of the stage. */
  at?: Record<string, [number, number]>;
}

/** The structure the player checks: a pentagon with one chord. */
export const CHECKED: Structure = {
  name: "G",
  describe: "a pentagon with one chord",
  vertices: ["a", "b", "c", "d", "e"],
  edges: [
    ["a", "b"],
    ["b", "c"],
    ["c", "d"],
    ["d", "e"],
    ["e", "a"],
    ["b", "d"],
  ],
  at: { a: [50, 14], b: [86, 42], c: [72, 86], d: [28, 86], e: [14, 42] },
};

/** Four candidate structures for the theory, for the table. */
export const CANDIDATES: Structure[] = [
  { name: "C4", describe: "a square", vertices: ["a", "b", "c", "d"], edges: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "a"]] },
  { name: "K3+e", describe: "a triangle with a tail", vertices: ["a", "b", "c", "d"], edges: [["a", "b"], ["b", "c"], ["a", "c"], ["c", "d"]] },
  { name: "P3+v", describe: "a path and a lone vertex", vertices: ["a", "b", "c", "d"], edges: [["a", "b"], ["b", "c"]] },
  { name: "C5", describe: "a pentagon", vertices: ["a", "b", "c", "d", "e"], edges: [["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"], ["e", "a"]] },
];
