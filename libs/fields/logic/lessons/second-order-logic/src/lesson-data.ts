import type { GraphEdge, GraphNode } from "@cs/visualization";

/** A network of servers: two groups that are not linked to each other. */
export const NODES: GraphNode[] = [
  { id: "a", label: "a", x: 12, y: 30 },
  { id: "b", label: "b", x: 32, y: 14 },
  { id: "c", label: "c", x: 32, y: 62 },
  { id: "d", label: "d", x: 52, y: 40 },
  { id: "e", label: "e", x: 72, y: 20 },
  { id: "f", label: "f", x: 90, y: 50 },
  { id: "g", label: "g", x: 70, y: 82 },
];

export const EDGES: GraphEdge[] = [
  { from: "a", to: "b" },
  { from: "a", to: "c" },
  { from: "b", to: "d" },
  { from: "c", to: "d" },
  { from: "e", to: "f" },
  { from: "f", to: "g" },
];

/** The question: can a reach g? */
export const FROM = "a";
export const TO = "g";
