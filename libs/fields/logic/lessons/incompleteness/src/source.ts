/** The code shown beside the players. timeline.test.ts runs these exact texts. */
export const NUMBER_SOURCE = `// A formula becomes a number, one digit per symbol. Gödel used powers of
// primes; any encoding that a program can compute and undo will do.
const CODE = { "¬": 1, "→": 2, "∀": 3, "(": 4, ")": 5, "=": 6, "0": 7, "S": 8, "x": 9 };

function godelNumber(formula: string): bigint {
  let n = 0n;
  for (const symbol of formula) {
    n = n * 10n + BigInt(CODE[symbol]); // append the symbol's digit
  }
  return n; // ⌜formula⌝: a statement about formulas is now one about numbers
}`;

export const DIAGONAL_SOURCE = `// Cantor's diagonal, turned on provability. Row k is the formula φk,
// column n says whether φk(n) is provable. D flips the diagonal.
function diagonal(provable: (k: number, n: number) => boolean, count: number): boolean[] {
  const d: boolean[] = [];
  for (let n = 0; n < count; n++) {
    d.push(!provable(n, n)); // D(n): "φn(n) is not provable"
  }
  return d; // D differs from every row k at column k
}`;
