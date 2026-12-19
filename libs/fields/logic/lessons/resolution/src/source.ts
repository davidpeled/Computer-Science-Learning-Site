/** The rule shown beside the player. timeline.test.ts runs this exact text and compares it with resolve.ts. */
export const RESOLVE_SOURCE = `type Literal = { name: string; negated: boolean };
type Clause = Literal[];

// From (a ∨ x) and (b ∨ ¬x), conclude (a ∨ b).
function resolve(left: Clause, right: Clause): Clause | null {
  const clash = left.filter((l) =>
    right.some((r) => r.name === l.name && r.negated !== l.negated));
  if (clash.length !== 1) return null; // nothing to cancel, or a useless x ∨ ¬x

  const x = clash[0].name;
  const result: Clause = [];
  for (const l of [...left, ...right]) {
    const seen = result.some((r) => r.name === l.name && r.negated === l.negated);
    if (l.name !== x && !seen) result.push(l);
  }
  return result; // empty: the clauses contradict each other
}`;
