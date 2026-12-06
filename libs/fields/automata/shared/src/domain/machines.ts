import type { AutomatonShape } from "./automaton-frame";

/**
 * Plain finite automata, as data. Lessons run them (and show the code that does) and draw them with an
 * `AutomatonShape`; `arrowsOf` turns a machine into the arrows that shape must have, so a test can check the
 * picture is the machine that runs.
 */
export const EPSILON = "ε";

export interface Dfa {
  states: string[];
  alphabet: string[];
  start: string;
  accept: string[];
  /** delta[state][symbol] = the next state. Total: every state has an arrow for every symbol. */
  delta: Record<string, Record<string, string>>;
}

export interface Nfa {
  states: string[];
  alphabet: string[];
  start: string;
  accept: string[];
  /** delta[state][symbol or "ε"] = the states it can move to. A missing entry means none. */
  delta: Record<string, Record<string, string[]>>;
}

export interface MachineArrow {
  from: string;
  to: string;
  label: string;
}

/** The arrows a drawing of the machine has: one per pair of states, its symbols in alphabet order (ε first), joined by ", ". */
export function arrowsOf(machine: Dfa | Nfa): MachineArrow[] {
  const order = [EPSILON, ...machine.alphabet];
  const arrows = new Map<string, MachineArrow & { symbols: string[] }>();
  for (const from of machine.states) {
    for (const symbol of order) {
      const raw = machine.delta[from]?.[symbol];
      const targets = raw === undefined ? [] : Array.isArray(raw) ? raw : [raw];
      for (const to of targets) {
        const key = `${from}>${to}`;
        const arrow = arrows.get(key) ?? { from, to, label: "", symbols: [] };
        arrow.symbols.push(symbol);
        arrows.set(key, arrow);
      }
    }
  }
  return [...arrows.values()].map(({ from, to, symbols }) => ({ from, to, label: symbols.join(", ") }));
}

/** The arrows of a drawing, as (from, to, label), sorted: compare with `arrowsOf` in a test. */
export function arrowsOfShape(shape: AutomatonShape, ids: (id: string) => string = (id) => id): MachineArrow[] {
  return sortArrows(shape.transitions.map((t) => ({ from: ids(t.from), to: ids(t.to), label: t.label })));
}

export function sortArrows(arrows: MachineArrow[]): MachineArrow[] {
  return [...arrows].sort((a, b) => `${a.from}>${a.to}`.localeCompare(`${b.from}>${b.to}`));
}

/** Every state reachable from `states` by ε-moves alone, `states` included, in the machine's state order. */
export function epsilonClosure(nfa: Nfa, states: Iterable<string>): string[] {
  const seen = new Set(states);
  const stack = [...seen];
  while (stack.length) {
    const state = stack.pop()!;
    for (const next of nfa.delta[state]?.[EPSILON] ?? []) {
      if (!seen.has(next)) {
        seen.add(next);
        stack.push(next);
      }
    }
  }
  return nfa.states.filter((s) => seen.has(s));
}

/** The states reachable from `states` on one `symbol` (no ε-moves), in the machine's state order. */
export function moveOn(nfa: Nfa, states: Iterable<string>, symbol: string): string[] {
  const next = new Set<string>();
  for (const state of states) for (const to of nfa.delta[state]?.[symbol] ?? []) next.add(to);
  return nfa.states.filter((s) => next.has(s));
}

/** Runs a DFA: the state after each symbol (the start state first) and whether it accepts. */
export function runDfa(dfa: Dfa, input: string[]): { path: string[]; accepted: boolean } {
  const path = [dfa.start];
  for (const symbol of input) path.push(dfa.delta[path.at(-1)!]![symbol]!);
  return { path, accepted: dfa.accept.includes(path.at(-1)!) };
}

/** Runs an NFA by tracking every state it could be in: the set after each symbol (the start closure first). */
export function runNfa(nfa: Nfa, input: string[]): { sets: string[][]; accepted: boolean } {
  const sets = [epsilonClosure(nfa, [nfa.start])];
  for (const symbol of input) sets.push(epsilonClosure(nfa, moveOn(nfa, sets.at(-1)!, symbol)));
  return { sets, accepted: sets.at(-1)!.some((s) => nfa.accept.includes(s)) };
}

/** Splits "abba" into ["a", "b", "b", "a"]. */
export function symbols(text: string): string[] {
  return [...text];
}
