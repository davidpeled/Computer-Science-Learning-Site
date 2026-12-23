/** The two functions shown beside the players. timeline.test.ts runs this exact text. */
export const SUM_SOURCE = `// The sum of the first n odd numbers. Claim P(n): it is n².
function sumOfOdds(n: number): number {
  if (n === 0) return 0;                 // base case: 0 = 0²
  return sumOfOdds(n - 1) + (2 * n - 1); // step: (n - 1)² + 2n - 1 = n²
}`;

export const COUNT_SOURCE = `type Tree = Leaf | { left: Tree; right: Tree };

// Claim: every tree has one more leaf than inner nodes.
function count(tree: Tree): { leaves: number; inner: number } {
  if (isLeaf(tree)) return { leaves: 1, inner: 0 };
  const l = count(tree.left);  // claim holds here: a smaller tree
  const r = count(tree.right); // and here
  return { leaves: l.leaves + r.leaves, inner: l.inner + r.inner + 1 };
}`;
