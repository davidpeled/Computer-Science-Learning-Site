import { epsilonClosure, moveOn, type Dfa, type Nfa } from "@cs/automata-shared";

/** One thing the construction did, in order: the timeline turns each into a step. */
export type SubsetEvent =
  | { kind: "start"; set: string[] }
  | { kind: "arrow"; from: string[]; symbol: string; to: string[]; isNew: boolean }
  | { kind: "done"; set: string[] };

export const keyOf = (set: string[]) => set.join(",");

/** The subset construction, as shown in ./source, reporting each step. DFA states are named by their set's key. */
export function toDfa(nfa: Nfa, onEvent: (event: SubsetEvent) => void = () => {}): Dfa {
  const start = epsilonClosure(nfa, [nfa.start]);
  const sets = [start];
  const todo = [start];
  const delta: Dfa["delta"] = {};
  onEvent({ kind: "start", set: start });

  while (todo.length > 0) {
    const set = todo.shift()!;
    const row: Record<string, string> = {};
    delta[keyOf(set)] = row;
    for (const symbol of nfa.alphabet) {
      const next = epsilonClosure(nfa, moveOn(nfa, set, symbol));
      const isNew = !sets.some((s) => keyOf(s) === keyOf(next));
      if (isNew) {
        sets.push(next);
        todo.push(next);
      }
      row[symbol] = keyOf(next);
      onEvent({ kind: "arrow", from: set, symbol, to: next, isNew });
    }
    onEvent({ kind: "done", set });
  }

  const accept = sets.filter((s) => s.some((q) => nfa.accept.includes(q)));
  return { states: sets.map(keyOf), alphabet: nfa.alphabet, start: keyOf(start), accept: accept.map(keyOf), delta };
}
