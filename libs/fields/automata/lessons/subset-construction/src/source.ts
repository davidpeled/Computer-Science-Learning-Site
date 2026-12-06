/** The code shown beside the construction. The timeline runs the same algorithm (toDfa in ./subset) and a test checks the result. */
export const SOURCE = `function toDfa(nfa: Nfa): Dfa {
  // Each DFA state is a set of NFA states, written as a key like "q0,q1".
  const start = closure(nfa, [nfa.start]);
  const sets = [start];
  const todo = [start];
  const delta: Record<string, Record<string, string>> = {};

  while (todo.length > 0) {
    const set = todo.shift()!;
    delta[key(set)] = {};
    for (const symbol of nfa.alphabet) {
      const next = closure(nfa, move(nfa, set, symbol));
      if (!sets.some((s) => key(s) === key(next))) {
        sets.push(next); // a set we have not seen: a new DFA state
        todo.push(next);
      }
      delta[key(set)][symbol] = key(next);
    }
  }

  // A set accepts if any NFA state in it accepts.
  const accept = sets.filter((s) => s.some((q) => nfa.accept.includes(q)));
  return { start: key(start), accept: accept.map(key), delta };
}`;
