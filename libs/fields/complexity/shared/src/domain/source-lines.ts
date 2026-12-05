/**
 * The 1-based line of the `nth` line of `source` that contains `needle`. A lesson's timeline points at
 * lines of the code shown beside it by looking them up, so editing the excerpt cannot leave a step
 * pointing at the wrong line. Throws when the text is not there: a step must point at real code.
 */
export function lineOf(source: string, needle: string, nth = 1): number {
  let seen = 0;
  const lines = source.split("\n");
  for (const [index, line] of lines.entries()) {
    if (line.includes(needle) && ++seen === nth) return index + 1;
  }
  throw new Error(`Line ${nth} containing "${needle}" is not in the source.`);
}
