import { defineAutomaton, transitionKey, type AutomatonShape } from "@cs/visualization";
import { explore, type Edge, type TransitionSystem } from "@cs/formal-verification-shared";

/* ───────────────────── A Büchi automaton on its own ────────────────── */

/** Accepts the endless words over a and b with a's without end. State Y: an a was just read. */
export const AGAIN = { start: "N", accept: "Y", next: (_state: string, letter: string) => (letter === "a" ? "Y" : "N") };

export const AGAIN_SHAPE: AutomatonShape = defineAutomaton(
  [
    { id: "N", label: "N", x: 32, y: 56, start: true },
    { id: "Y", label: "Y", x: 68, y: 56, accept: true },
  ],
  [
    { from: "N", to: "N", label: "b" },
    { from: "N", to: "Y", label: "a" },
    { from: "Y", to: "Y", label: "a" },
    { from: "Y", to: "N", label: "b" },
  ],
);

/** Does a deterministic Büchi automaton accept `stem` followed by `loop` for ever? Only the states seen on the repeating part count. */
export function accepts(stem: readonly string[], loop: readonly string[]): boolean {
  let state = AGAIN.start;
  for (const letter of stem) state = AGAIN.next(state, letter);
  // After as many rounds as there are states, the rounds themselves repeat.
  for (let round = 0; round < 2; round++) for (const letter of loop) state = AGAIN.next(state, letter);
  let seen = false;
  for (let round = 0; round < 2; round++) {
    for (const letter of loop) {
      state = AGAIN.next(state, letter);
      seen ||= state === AGAIN.accept;
    }
  }
  return seen;
}

/* ─────────────────────────── Client and opposite ───────────────────── */

/** A client that sends a request and tries again whenever it fails: idle, waiting, trying again later, served. */
export const CLIENT: Edge[] = [
  { from: "I", to: "W", label: "ask" },
  { from: "W", to: "S", label: "ok" },
  { from: "W", to: "T", label: "fail" },
  { from: "T", to: "W", label: "retry" },
  { from: "S", to: "I", label: "done" },
];
export const isOpen = (client: string) => client === "W" || client === "T";
export const isServed = (client: string) => client === "S";

/**
 * The automaton for the opposite of G (open → F served): at some moment a request is open and is never served after.
 * It reads the client's states. In 0 it waits, and may guess that this open request is the one; in 1 it only goes on
 * while nothing is served.
 */
export const OPPOSITE = { start: "0", accept: "1", next: (state: string, client: string): string[] => (state === "0" ? ["0", ...(isOpen(client) ? ["1"] : [])] : isServed(client) ? [] : ["1"]) };

/** Both together: the client moves, and the automaton reads the state it moves to. */
export const PRODUCT: TransitionSystem<{ client: string; watcher: string }> = {
  start: { client: "I", watcher: OPPOSITE.start },
  key: ({ client, watcher }) => client + watcher,
  moves: ({ client, watcher }) => CLIENT.filter((edge) => edge.from === client).flatMap((edge) => OPPOSITE.next(watcher, edge.to).map((next) => ({ label: edge.label, to: { client: edge.to, watcher: next } }))),
};
export const PRODUCT_EDGES = explore(PRODUCT).edges;
export const PRODUCT_STATES = [...explore(PRODUCT).states.keys()];

export const CHECK_SHAPE: AutomatonShape = defineAutomaton(
  [
    { id: "I", label: "I", x: 11, y: 15, start: true },
    { id: "W", label: "W", x: 36, y: 15, badge: "right" },
    { id: "S", label: "S", x: 11, y: 44, badge: "left" },
    { id: "T", label: "T", x: 36, y: 44, badge: "right" },
    { id: "n0", label: "0", x: 13, y: 84, start: true },
    { id: "n1", label: "1", x: 36, y: 84, accept: true },
    { id: "I0", label: "I0", x: 61, y: 15, start: true },
    { id: "W0", label: "W0", x: 77, y: 15 },
    { id: "T0", label: "T0", x: 93, y: 15 },
    { id: "S0", label: "S0", x: 61, y: 50 },
    { id: "W1", label: "W1", x: 77, y: 84, accept: true },
    { id: "T1", label: "T1", x: 93, y: 84, accept: true },
  ],
  [
    ...CLIENT.map(({ from, to, label }) => ({ from, to, label })),
    { from: "n0", to: "n0", label: "any" },
    { from: "n0", to: "n1", label: "open" },
    { from: "n1", to: "n1", label: "not S" },
    ...PRODUCT_EDGES.map(({ from, to, label }) => ({ from, to, label })),
  ],
);
export const productKeys = (edges: readonly Edge[]) => edges.map((edge) => transitionKey(edge.from, edge.to));

/** The shortest walk of at least one edge. */
export function findPath(from: string, to: string, edges: readonly Edge[]): Edge[] | null {
  const seen = new Set<string>();
  const todo: { at: string; path: Edge[] }[] = [{ at: from, path: [] }];
  while (todo.length > 0) {
    const { at, path } = todo.shift()!;
    for (const edge of edges.filter((e) => e.from === at)) {
      if (edge.to === to) return [...path, edge];
      if (seen.has(edge.to)) continue;
      seen.add(edge.to);
      todo.push({ at: edge.to, path: [...path, edge] });
    }
  }
  return null;
}

/** A way in and a circle through an accepting state, or null when no run of the product is accepted. */
export function findBrokenRun(edges: readonly Edge[], states: readonly string[], start: string): { wayIn: Edge[]; circle: Edge[] } | null {
  for (const state of states) {
    if (!state.endsWith(OPPOSITE.accept)) continue;
    const circle = findPath(state, state, edges);
    if (circle) return { wayIn: findPath(start, state, edges)!, circle };
  }
  return null;
}
