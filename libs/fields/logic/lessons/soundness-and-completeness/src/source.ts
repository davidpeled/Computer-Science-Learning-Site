/** The code shown beside the players. timeline.test.ts runs these exact texts. */
export const SOUND_SOURCE = `// Soundness, checked by brute force: in every row where all the
// hypotheses are true, every line of the proof is true too.
function isSound(lines: Formula[], hypotheses: Formula[], vars: string[]): boolean {
  for (const env of assignments(vars)) {
    if (!hypotheses.every((h) => evaluate(h, env))) continue; // row out of play
    for (const line of lines) {
      if (!evaluate(line, env)) return false; // true premises, false line
    }
  }
  return true; // every line follows from the hypotheses
}`;

export const KALMAR_SOURCE = `// Kalmár's proof of completeness, as a recursion over the variables.
// fixed holds literals such as "p" or "¬q"; true means: fixed ⊢ φ.
function provable(phi: Formula, vars: string[], fixed: string[]): boolean {
  if (vars.length === 0) {
    // Kalmár's lemma: the literals prove φ when φ is true in their row
    return evaluate(phi, rowOf(fixed));
  }
  const [x, ...rest] = vars;
  const withX = provable(phi, rest, [...fixed, x]);
  const withNotX = provable(phi, rest, [...fixed, "¬" + x]);
  return withX && withNotX; // proof by cases: x is no longer needed
}`;
