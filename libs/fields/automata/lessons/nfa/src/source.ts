/** The code shown beside the runs. The timelines run the same steps (runNfa, epsilonClosure and moveOn from @cs/automata-shared). */
export const SOURCE = `type Nfa = {
  start: string;
  accept: string[];
  // Any number of arrows per symbol, and "ε" for free moves.
  delta: Record<string, Record<string, string[]>>;
};

function accepts(nfa: Nfa, input: string): boolean {
  // Follow every guess at once: keep the set of states we could be in.
  let current = closure(nfa, [nfa.start]);
  for (const symbol of input) {
    const next: string[] = [];
    for (const state of current) {
      next.push(...(nfa.delta[state]?.[symbol] ?? []));
    }
    current = closure(nfa, next);
  }
  return current.some((state) => nfa.accept.includes(state));
}

// The states plus everything reachable by ε-moves alone.
function closure(nfa: Nfa, states: string[]): string[] {
  const seen = new Set(states);
  const stack = [...seen];
  while (stack.length > 0) {
    const state = stack.pop()!;
    for (const to of nfa.delta[state]?.["ε"] ?? []) {
      if (!seen.has(to)) {
        seen.add(to);
        stack.push(to);
      }
    }
  }
  return [...seen];
}`;
