/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `function newestEntry(log: Entry[]): Entry | undefined {
  if (log.length === 0) return undefined; // step 1: check
  return log[log.length - 1];             // step 2: jump straight to the slot
}`;
