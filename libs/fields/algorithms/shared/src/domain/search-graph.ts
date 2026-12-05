import { defineGraph } from "@cs/visualization";

/**
 * The small network breadth-first and depth-first search both walk, so the two lessons can be compared
 * step for step. Unweighted: a road is just "you can go from here to there". Edges are listed so that
 * each node's neighbors come out in alphabetical order.
 */
export const SEARCH_SHAPE = defineGraph(
  [
    { id: "a", label: "A", x: 10, y: 50 },
    { id: "b", label: "B", x: 33, y: 16 },
    { id: "c", label: "C", x: 33, y: 84 },
    { id: "d", label: "D", x: 60, y: 16 },
    { id: "e", label: "E", x: 60, y: 50 },
    { id: "f", label: "F", x: 60, y: 84 },
    { id: "g", label: "G", x: 90, y: 50 },
  ],
  [
    { from: "a", to: "b" },
    { from: "a", to: "c" },
    { from: "b", to: "d" },
    { from: "b", to: "e" },
    { from: "c", to: "e" },
    { from: "c", to: "f" },
    { from: "d", to: "g" },
    { from: "e", to: "g" },
    { from: "f", to: "g" },
  ],
);

export const SEARCH_START = "a";
