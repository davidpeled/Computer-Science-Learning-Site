/** The code shown beside the players. ./product has the same algorithms with events, and timeline.test.ts runs both. */
export const PRODUCT_SOURCE = `function product(m1: Dfa, m2: Dfa, accepts: (a: boolean, b: boolean) => boolean): Dfa {
  const start = [m1.start, m2.start];
  const pairs = [start];
  const todo = [start];
  const delta: Record<string, Record<string, string>> = {};

  while (todo.length > 0) {
    const [p, q] = todo.shift()!;
    delta[key([p, q])] = {};
    for (const symbol of m1.alphabet) {
      const next = [m1.delta[p][symbol], m2.delta[q][symbol]]; // both move
      if (!pairs.some((pair) => key(pair) === key(next))) {
        pairs.push(next); // a pair we have not seen: a new state
        todo.push(next);
      }
      delta[key([p, q])][symbol] = key(next);
    }
  }

  // "both" is (a, b) => a && b, "either" is (a, b) => a || b.
  const accept = pairs.filter(([p, q]) => accepts(m1.accept.includes(p), m2.accept.includes(q)));
  return { states: pairs.map(key), alphabet: m1.alphabet, start: key(start), accept: accept.map(key), delta };
}`;

export const CHECK_SOURCE = `// The shortest run of the system that puts the monitor in a bad state, or null.
function findViolation(system: Machine, monitor: Machine): string[] | null {
  const todo = [{ s: system.start, m: monitor.start, run: [] as string[] }];
  const seen = new Set([key([system.start, monitor.start])]);
  while (todo.length > 0) {
    const { s, m, run } = todo.shift()!;
    if (monitor.accept.includes(m)) return run; // the rule is broken
    for (const event of Object.keys(system.delta[s])) {
      const next = { s: system.delta[s][event], m: monitor.delta[m][event], run: [...run, event] };
      if (seen.has(key([next.s, next.m]))) continue;
      seen.add(key([next.s, next.m]));
      todo.push(next);
    }
  }
  return null; // every reachable pair is fine
}`;
