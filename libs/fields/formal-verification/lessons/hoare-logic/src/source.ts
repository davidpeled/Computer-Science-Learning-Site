/** The programs of the two proofs. The field's own parser reads them, so the proofs are about this text. */
export const SWAP_SOURCE = `x = x + y;
y = x - y;
x = x - y;`;

export const MULTIPLY_SOURCE = `r = 0;
i = 0;
while (i < n) {
  r = r + m;
  i = i + 1;
}`;
