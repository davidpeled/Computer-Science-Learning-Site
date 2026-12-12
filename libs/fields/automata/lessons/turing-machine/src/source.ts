/** The code shown beside the run. The timeline runs the same machine (ZERO_ONE in ./machines) and a test checks they agree. */
export const SOURCE = `// A Turing machine for 0ⁿ1ⁿ. Each rule: [write, move, next state].
const BLANK = "␣";
const tm = {
  start: "q0",
  accept: "acc",
  reject: "rej",
  delta: {
    q0: { "0": ["x", "R", "q1"], y: ["y", "R", "q3"], "␣": ["␣", "R", "q3"] },
    q1: { "0": ["0", "R", "q1"], "1": ["y", "L", "q2"], y: ["y", "R", "q1"] },
    q2: { "0": ["0", "L", "q2"], x: ["x", "R", "q0"], y: ["y", "L", "q2"] },
    q3: { y: ["y", "R", "q3"], "␣": ["␣", "R", "acc"] },
  },
};

function run(input: string): boolean {
  const tape = [...input];
  let head = 0;
  let state = tm.start;
  while (state !== tm.accept && state !== tm.reject) {
    const symbol = tape[head] ?? BLANK;
    const rule = tm.delta[state][symbol];
    if (!rule) {
      state = tm.reject; // no rule for this symbol: reject
      break;
    }
    const [write, move, next] = rule;
    tape[head] = write;
    head += move === "R" ? 1 : -1;
    state = next;
  }
  return state === tm.accept;
}

run("0011"); // true`;
