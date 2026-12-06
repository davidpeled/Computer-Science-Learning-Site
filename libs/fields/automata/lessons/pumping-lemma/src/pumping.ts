import type { Dfa } from "@cs/automata-shared";

/** A split of a string into x, y and z, by the lengths of x and y. */
export interface Split {
  x: number;
  y: number;
}

/** x yⁱ z as one string. */
export function pump(s: string, split: Split, i: number): string {
  const x = s.slice(0, split.x);
  const y = s.slice(split.x, split.x + split.y);
  const z = s.slice(split.x + split.y);
  return x + y.repeat(i) + z;
}

/** The language aⁿbⁿ: some a's, then exactly as many b's. */
export function isAnBn(s: string): boolean {
  const n = s.length / 2;
  return Number.isInteger(n) && s === "a".repeat(n) + "b".repeat(n);
}

/**
 * Where a DFA's run on `s` first visits a state it has been in before. The symbols read between the two visits are
 * y, the ones before are x. Within the first p symbols there must be such a repeat (p = the number of states).
 */
export function firstLoop(dfa: Dfa, s: string): { split: Split; path: string[] } | undefined {
  const path = [dfa.start];
  for (const symbol of s) {
    const next = dfa.delta[path.at(-1)!]![symbol]!;
    const seen = path.indexOf(next);
    path.push(next);
    if (seen >= 0) return { split: { x: seen, y: path.length - 1 - seen }, path };
  }
  return undefined;
}
