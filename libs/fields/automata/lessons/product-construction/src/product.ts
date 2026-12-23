import type { Dfa } from "@cs/automata-shared";

export type Pair = readonly [string, string];
/** One name for a pair of states: "E" and "N" make "EN". */
export const key = ([p, q]: Pair | readonly string[]) => `${p}${q}`;

export type ProductEvent =
  | { kind: "start"; pair: Pair }
  | { kind: "arrow"; from: Pair; symbol: string; to: Pair; isNew: boolean }
  | { kind: "done"; pair: Pair };

/** When a pair accepts, given whether each half does. */
export type Accepts = (a: boolean, b: boolean) => boolean;

/** The algorithm of PRODUCT_SOURCE, reporting every move. */
export function product(m1: Dfa, m2: Dfa, accepts: Accepts, onEvent: (event: ProductEvent) => void = () => {}): Dfa {
  const start: Pair = [m1.start, m2.start];
  const pairs: Pair[] = [start];
  const todo: Pair[] = [start];
  const delta: Dfa["delta"] = {};
  onEvent({ kind: "start", pair: start });
  while (todo.length > 0) {
    const pair = todo.shift()!;
    const [p, q] = pair;
    const row: Record<string, string> = (delta[key(pair)] = {});
    for (const symbol of m1.alphabet) {
      const next: Pair = [m1.delta[p]![symbol]!, m2.delta[q]![symbol]!];
      const isNew = !pairs.some((other) => key(other) === key(next));
      if (isNew) {
        pairs.push(next);
        todo.push(next);
      }
      row[symbol] = key(next);
      onEvent({ kind: "arrow", from: pair, symbol, to: next, isNew });
    }
    onEvent({ kind: "done", pair });
  }
  const accept = pairs.filter(([p, q]) => accepts(m1.accept.includes(p), m2.accept.includes(q)));
  return { states: pairs.map(key), alphabet: m1.alphabet, start: key(start), accept: accept.map(key), delta };
}

/**
 * A machine that need not have an arrow for every event: a system that simply cannot do some things in some
 * states. For a monitor, `accept` lists the bad states.
 */
export type Machine = Dfa;

export type CheckEvent =
  | { kind: "look"; pair: Pair; run: string[]; bad: boolean }
  | { kind: "move"; from: Pair; event: string; to: Pair; run: string[]; isNew: boolean };

/** The algorithm of CHECK_SOURCE, reporting every move. */
export function findViolation(system: Machine, monitor: Machine, onEvent: (event: CheckEvent) => void = () => {}): string[] | null {
  const first: Pair = [system.start, monitor.start];
  const todo: { pair: Pair; run: string[] }[] = [{ pair: first, run: [] }];
  const seen = new Set([key(first)]);
  while (todo.length > 0) {
    const { pair, run } = todo.shift()!;
    const [s, m] = pair;
    const bad = monitor.accept.includes(m);
    onEvent({ kind: "look", pair, run, bad });
    if (bad) return run;
    for (const event of Object.keys(system.delta[s]!)) {
      const to: Pair = [system.delta[s]![event]!, monitor.delta[m]![event]!];
      const isNew = !seen.has(key(to));
      onEvent({ kind: "move", from: pair, event, to, run: [...run, event], isNew });
      if (!isNew) continue;
      seen.add(key(to));
      todo.push({ pair: to, run: [...run, event] });
    }
  }
  return null;
}
