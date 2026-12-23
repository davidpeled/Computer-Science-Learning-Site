/**
 * A transition system: the states a program or protocol can be in, and the moves between them. Every model in
 * this field is one, and the lessons explore it with real code, so the pictures are what the search found.
 */
export interface Move<S> {
  /** Who or what moves: a thread's name, an event. */
  label: string;
  to: S;
}

export interface TransitionSystem<S> {
  start: S;
  moves: (state: S) => Move<S>[];
  /** A short, unique name for a state: letters, digits and underscores, so it can be a node id. */
  key: (state: S) => string;
}

export interface Edge {
  from: string;
  to: string;
  label: string;
}

export type ExploreEvent<S> =
  | { kind: "visit"; state: S; key: string }
  | { kind: "move"; from: S; to: S; edge: Edge; isNew: boolean }
  | { kind: "bad"; state: S; key: string; path: Edge[] };

export interface Exploration<S> {
  states: Map<string, S>;
  edges: Edge[];
  /** The shortest run to a bad state, or null when no reachable state is bad. */
  path: Edge[] | null;
}

/**
 * Breadth-first search over every state the system can reach. Stops at the first state for which `isBad` holds
 * and returns the run that leads there, which is the shortest one. With no `isBad`, visits everything.
 */
export function explore<S>(system: TransitionSystem<S>, isBad: (state: S) => boolean = () => false, on: (event: ExploreEvent<S>) => void = () => {}): Exploration<S> {
  const first = system.key(system.start);
  const states = new Map([[first, system.start]]);
  const cameBy = new Map<string, Edge>();
  const edges: Edge[] = [];
  const pathTo = (key: string): Edge[] => {
    const path: Edge[] = [];
    for (let edge = cameBy.get(key); edge; edge = cameBy.get(edge.from)) path.unshift(edge);
    return path;
  };
  if (isBad(system.start)) {
    on({ kind: "bad", state: system.start, key: first, path: [] });
    return { states, edges, path: [] };
  }
  const todo = [system.start];
  while (todo.length > 0) {
    const state = todo.shift()!;
    const from = system.key(state);
    on({ kind: "visit", state, key: from });
    for (const move of system.moves(state)) {
      const to = system.key(move.to);
      const edge = { from, to, label: move.label };
      const isNew = !states.has(to);
      edges.push(edge);
      if (isNew) {
        states.set(to, move.to);
        cameBy.set(to, edge);
        todo.push(move.to);
      }
      on({ kind: "move", from: state, to: move.to, edge, isNew });
      if (isNew && isBad(move.to)) {
        const path = pathTo(to);
        on({ kind: "bad", state: move.to, key: to, path });
        return { states, edges, path };
      }
    }
  }
  return { states, edges, path: null };
}

/** A run that never ends: a way in (`stem`) and a circle (`loop`) that starts and ends in the same state. */
export interface Lasso {
  stem: Edge[];
  loop: Edge[];
}

/** The shortest run of edges from one state to another over `edges`, using only states in `inside`. A circle needs at least one edge. */
function shortest(edges: readonly Edge[], from: string, to: string, inside: (key: string) => boolean): Edge[] | null {
  const seen = new Set<string>();
  const todo: { at: string; path: Edge[] }[] = [{ at: from, path: [] }];
  while (todo.length > 0) {
    const { at, path } = todo.shift()!;
    for (const edge of edges) {
      if (edge.from !== at || !inside(edge.to)) continue;
      if (edge.to === to) return [...path, edge];
      if (seen.has(edge.to)) continue;
      seen.add(edge.to);
      todo.push({ at: edge.to, path: [...path, edge] });
    }
  }
  return null;
}

/**
 * A run on which, from some moment on, every state satisfies `stays`: a circle that never leaves those states,
 * and the shortest way into it. This is what breaks a promise that something will eventually happen. `fair` can
 * reject circles that only exist because somebody who could move never gets to.
 */
export function findLasso<S>(system: TransitionSystem<S>, stays: (state: S) => boolean, fair: (loop: Edge[]) => boolean = () => true): Lasso | null {
  const { states, edges } = explore(system);
  const inside = (key: string) => stays(states.get(key)!);
  const start = system.key(system.start);
  for (const key of states.keys()) {
    if (!inside(key)) continue;
    const loop = shortest(edges, key, key, inside);
    if (!loop || !fair(loop)) continue;
    return { stem: key === start ? [] : shortest(edges, start, key, () => true)!, loop };
  }
  return null;
}
