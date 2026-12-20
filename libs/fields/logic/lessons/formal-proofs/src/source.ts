/** The checker shown beside the player. timeline.test.ts runs this exact text on the lesson's proofs. */
export const CHECK_SOURCE = `// Each line is a hypothesis, an instance of an axiom, or follows from two
// earlier lines by modus ponens. Checking a proof needs no insight at all.
function checkProof(lines: Line[], hypotheses: Formula[]): number | null {
  for (const [i, line] of lines.entries()) {
    let ok: boolean;
    if (line.rule === "hyp") {
      ok = hypotheses.some((h) => same(h, line.formula));
    } else if (line.rule === "mp") {
      const [a, b] = line.from; // φ on line a, φ → ψ on line b
      const rule = lines[b - 1].formula;
      ok = a <= i && b <= i && rule.op === "implies"
        && same(rule.left, lines[a - 1].formula) && same(rule.right, line.formula);
    } else {
      ok = instanceOf(AXIOMS[line.rule], line.formula) !== null; // A1, A2 or A3
    }
    if (!ok) return i + 1; // the first line that does not follow
  }
  return null; // every line checks: the last line is proved
}`;
