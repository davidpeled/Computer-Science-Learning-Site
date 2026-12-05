/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `function hasDuplicate(names: string[]): boolean {
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      if (names[i] === names[j]) return true; // one comparison
    }
  }
  return false;
}`;
