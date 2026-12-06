import type { VizMark } from "../engine/marks";

/**
 * The frame type for design pattern lessons: a small diagram of participants
 * (classes, interfaces, objects) and their relationships, where each step can
 * highlight parts and send a message along an edge.
 */

export type NodeKind = "client" | "class" | "interface" | "object";
export type EdgeKind = "uses" | "implements" | "creates" | "notifies";

export interface DiagramNode {
  id: string;
  label: string;
  kind: NodeKind;
  /** Position of the node's center, in % of the stage (0–100). */
  x: number;
  y: number;
  /** Optional member lines, e.g. "update(state)". Keep to 1–3. */
  members?: string[];
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  kind: EdgeKind;
  label?: string;
}

export interface DiagramMessage {
  /** The edge the message travels along (from → to). */
  edge: string;
  label: string;
  /** Travel the edge backwards (a return value). */
  reverse?: boolean;
}

export interface DiagramFrame {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  /** Visual state per node or edge id. */
  marks: Record<string, VizMark>;
  /** A call in flight during this step. */
  message?: DiagramMessage;
  /**
   * Nodes or edges not present in this step (e.g. before creation). A hidden node hides its edges too. Hide an
   * edge alone when a link appears or moves, as a parent pointer does in a union-find forest.
   */
  hidden?: string[];
}

export function diagramFrame(nodes: DiagramNode[], edges: DiagramEdge[] = []): DiagramFrame {
  return { nodes, edges, marks: {} };
}
