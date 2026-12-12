/** Counts each symbol of `s`, in order of first appearance in `alphabet`. */
export function counts(s: string, alphabet: string[]): number[] {
  return alphabet.map((a) => [...s].filter((c) => c === a).length);
}

/** aⁿbⁿ (n ≥ 1): the language of S → a S b | a b. */
export function isAnBn(s: string): boolean {
  const n = s.length / 2;
  return n >= 1 && Number.isInteger(n) && s === "a".repeat(n) + "b".repeat(n);
}

/** aⁿbⁿcⁿ (n ≥ 0): as many a's, then b's, then c's. */
export function isAnBnCn(s: string): boolean {
  const n = s.length / 3;
  return Number.isInteger(n) && s === "a".repeat(n) + "b".repeat(n) + "c".repeat(n);
}

/** "3 a's, 5 b's and 3 c's". */
export function countABC(s: string): string {
  const [a, b, c] = counts(s, ["a", "b", "c"]);
  return `${a} a's, ${b} b's and ${c} c's`;
}
