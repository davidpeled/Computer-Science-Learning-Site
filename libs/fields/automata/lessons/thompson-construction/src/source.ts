/** The code shown beside the construction. The timeline runs the same functions (./thompson) and a test checks the result. */
export const SOURCE = `type Fragment = { start: number; end: number };

const edges: [from: number, symbol: string, to: number][] = [];
let count = 0;
const newState = () => count++;

// One symbol: start --c--> end.
function symbol(c: string): Fragment {
  const start = newState(), end = newState();
  edges.push([start, c, end]);
  return { start, end };
}

// x|y: a new start jumps into either one; both ends jump to a new end.
function union(x: Fragment, y: Fragment): Fragment {
  const start = newState(), end = newState();
  edges.push([start, "ε", x.start], [start, "ε", y.start]);
  edges.push([x.end, "ε", end], [y.end, "ε", end]);
  return { start, end };
}

// x*: skip x, or run it and loop back for another round.
function star(x: Fragment): Fragment {
  const start = newState(), end = newState();
  edges.push([start, "ε", x.start], [start, "ε", end]);
  edges.push([x.end, "ε", x.start], [x.end, "ε", end]);
  return { start, end };
}

// xy: when x ends, y begins.
function concat(x: Fragment, y: Fragment): Fragment {
  edges.push([x.end, "ε", y.start]);
  return { start: x.start, end: y.end };
}

// (a|b)*b, built from the inside out.
const nfa = concat(star(union(symbol("a"), symbol("b"))), symbol("b"));`;
