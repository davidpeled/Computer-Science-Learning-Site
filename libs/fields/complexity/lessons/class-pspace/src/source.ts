/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// Is "there exists x1, for all x2, there exists x3, ...: formula" true?
// Depth-first: only the current path of choices is in memory.
function evaluate(quantifiers: ("exists" | "forall")[], formula: (v: boolean[]) => boolean,
                  values: boolean[] = []): boolean {
  const i = values.length;
  if (i === quantifiers.length) return formula(values);   // all set: just compute
  const no = () => evaluate(quantifiers, formula, [...values, false]);
  const yes = () => evaluate(quantifiers, formula, [...values, true]);
  return quantifiers[i] === "exists" ? no() || yes()      // one choice must work
                                     : no() && yes();     // both choices must work
}`;
