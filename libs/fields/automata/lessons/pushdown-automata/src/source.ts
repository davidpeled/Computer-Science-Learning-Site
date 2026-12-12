/** The code shown beside the run: the same machine as PDA in ./timeline, written with an array as the stack. A test checks they agree. */
export const SOURCE = `// aⁿbⁿ: some a's, then exactly as many b's.
// The PDA's stack is an array; each branch is one arrow.
function accepts(input: string): boolean {
  const stack: string[] = [];
  stack.push("$");                // q0 → q1: ε,ε→$
  let state = "q1";
  for (const symbol of input) {
    if (state === "q1" && symbol === "a") {
      stack.push("A");            // q1 → q1: a,ε→A
    } else if (symbol === "b" && stack.at(-1) === "A") {
      stack.pop();                // b,A→ε
      state = "q2";
    } else {
      return false;               // no arrow fits: stuck
    }
  }
  return stack.at(-1) === "$";    // ε,$→ε into q3
}

accepts("aabb"); // true`;

/** The code above, runnable, so a test can check it agrees with the machine. */
export function accepts(input: string): boolean {
  const stack: string[] = [];
  stack.push("$");
  let state = "q1";
  for (const symbol of input) {
    if (state === "q1" && symbol === "a") {
      stack.push("A");
    } else if (symbol === "b" && stack.at(-1) === "A") {
      stack.pop();
      state = "q2";
    } else {
      return false;
    }
  }
  return stack.at(-1) === "$";
}
