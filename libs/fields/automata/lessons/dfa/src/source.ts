/** The code shown beside the run. The timeline runs the same machine (DFA in ./timeline) and a test checks they agree. */
export const SOURCE = `// A DFA: a start state, accepting states, and exactly
// one arrow out of every state for every symbol.
const dfa = {
  start: "r0",
  accept: ["r0"],
  delta: {
    r0: { "0": "r0", "1": "r1" },
    r1: { "0": "r2", "1": "r0" },
    r2: { "0": "r1", "1": "r2" },
  },
};

function accepts(input: string): boolean {
  let state = dfa.start;
  for (const symbol of input) {
    state = dfa.delta[state][symbol];
  }
  return dfa.accept.includes(state);
}

accepts("1100"); // 12 → true`;
