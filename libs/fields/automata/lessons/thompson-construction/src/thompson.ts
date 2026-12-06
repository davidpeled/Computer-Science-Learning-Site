import { EPSILON, type Nfa } from "@cs/automata-shared";

export type Fragment = { start: number; end: number };
export type Edge = [from: number, symbol: string, to: number];

/** One piece the construction built: which operator, the states and arrows it added, and the fragment it returns. */
export interface BuildEvent {
  kind: "symbol" | "union" | "star" | "concat";
  label: string;
  states: number[];
  edges: Edge[];
  fragment: Fragment;
}

/** Thompson's construction, as shown in ./source, reporting each piece as it is built. */
export function builder(onEvent: (event: BuildEvent) => void = () => {}) {
  const edges: Edge[] = [];
  let count = 0;
  const newState = () => count++;
  const report = (kind: BuildEvent["kind"], label: string, states: number[], added: Edge[], fragment: Fragment) => {
    edges.push(...added);
    onEvent({ kind, label, states, edges: added, fragment });
    return fragment;
  };
  return {
    edges,
    symbol(c: string): Fragment {
      const start = newState(), end = newState();
      return report("symbol", c, [start, end], [[start, c, end]], { start, end });
    },
    union(x: Fragment, y: Fragment): Fragment {
      const start = newState(), end = newState();
      return report("union", "|", [start, end], [[start, EPSILON, x.start], [start, EPSILON, y.start], [x.end, EPSILON, end], [y.end, EPSILON, end]], { start, end });
    },
    star(x: Fragment): Fragment {
      const start = newState(), end = newState();
      return report("star", "*", [start, end], [[start, EPSILON, x.start], [start, EPSILON, end], [x.end, EPSILON, x.start], [x.end, EPSILON, end]], { start, end });
    },
    concat(x: Fragment, y: Fragment): Fragment {
      return report("concat", "·", [], [[x.end, EPSILON, y.start]], { start: x.start, end: y.end });
    },
  };
}

/** The NFA for (a|b)*b, with states named "n0", "n1", … in the order they were made. */
export function buildExample(onEvent?: (event: BuildEvent) => void): Nfa {
  const b = builder(onEvent);
  const fragment = b.concat(b.star(b.union(b.symbol("a"), b.symbol("b"))), b.symbol("b"));
  const names = Array.from({ length: 10 }, (_, i) => `n${i}`);
  const delta: Nfa["delta"] = Object.fromEntries(names.map((n) => [n, {}]));
  for (const [from, symbol, to] of b.edges) (delta[`n${from}`]![symbol] ??= []).push(`n${to}`);
  return { states: names, alphabet: ["a", "b"], start: `n${fragment.start}`, accept: [`n${fragment.end}`], delta };
}
