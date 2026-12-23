/** Code shown in the lesson. timeline.test.ts runs both pieces. */
export const MAKE_SOURCE = `const made = new Map();

function makeNode(variable, low, high) {
  if (low === high) return low; // rule 1: the answer does not matter
  const key = \`\${variable}, \${low.id}, \${high.id}\`;
  if (!made.has(key)) made.set(key, { id: made.size + 2, variable, low, high });
  return made.get(key);         // rule 2: never make the same node twice
}`;

export const REACH_SOURCE = `function reachable(start, step) {
  let all = start; // a diagram
  while (true) {
    // one move from every state at once
    const more = or(all, step(all));
    // the same node: nothing is new
    if (more === all) return all;
    all = more;
  }
}`;
