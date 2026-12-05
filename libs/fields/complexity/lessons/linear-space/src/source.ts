/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `function firstRepeat(ids: string[]): string | undefined {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) return id;
    seen.add(id);                // one more slot of memory per new id
  }
  return undefined;
}`;
