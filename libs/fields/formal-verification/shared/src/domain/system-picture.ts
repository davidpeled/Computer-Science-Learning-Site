import { defineAutomaton, transitionKey, type AutomatonShape, type AutomatonState, type AutomatonTransition } from "@cs/visualization";
import type { Edge } from "./transition-system";

/** Where a state sits and what is written in it. The states and arrows themselves come from the system, not from here. */
export type StateSpot = Omit<AutomatonState, "id" | "start">;

/**
 * The picture of an explored system: one circle per state and one arrow per pair of states, with every mover's name
 * on it. Throws when a state has no spot, or a spot no state, so the picture cannot drift from the system.
 */
export function drawSystem(edges: readonly Edge[], start: string, spots: Readonly<Record<string, StateSpot>>, curves: Readonly<Record<string, Pick<AutomatonTransition, "bend" | "loop">>> = {}): AutomatonShape {
  const ids = new Set([start, ...edges.flatMap((edge) => [edge.from, edge.to])]);
  for (const id of ids) if (!spots[id]) throw new Error(`State "${id}" has no place in the picture.`);
  for (const id of Object.keys(spots)) if (!ids.has(id)) throw new Error(`"${id}" is in the picture but not in the system.`);
  const labels = new Map<string, { from: string; to: string; names: string[] }>();
  for (const { from, to, label } of edges) {
    const key = transitionKey(from, to);
    const arrow = labels.get(key) ?? { from, to, names: [] };
    if (!arrow.names.includes(label)) arrow.names.push(label);
    labels.set(key, arrow);
  }
  for (const key of Object.keys(curves)) if (!labels.has(key)) throw new Error(`Curve for "${key}", which is not a move of the system.`);
  return defineAutomaton(
    Object.entries(spots).map(([id, spot]) => ({ id, ...spot, ...(id === start && { start: true }) })),
    [...labels].map(([key, { from, to, names }]) => ({ from, to, label: names.join(", "), ...curves[key] })),
  );
}

/** The keys of the arrows along a run, for marking it. */
export const arrowsAlong = (path: readonly Edge[]): string[] => path.map((edge) => transitionKey(edge.from, edge.to));

/** The keys of the states along a run, the first one included. */
export const statesAlong = (path: readonly Edge[]): string[] => (path.length === 0 ? [] : [path[0]!.from, ...path.map((edge) => edge.to)]);
