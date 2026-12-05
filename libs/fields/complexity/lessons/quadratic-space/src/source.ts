/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// km markers of the stops along one road
function distanceTable(km: number[]): number[][] {
  const table: number[][] = [];
  for (let from = 0; from < km.length; from++) {
    table.push([]);                                   // a new row of n slots
    for (let to = 0; to < km.length; to++) {
      table[from].push(Math.abs(km[to] - km[from]));  // one slot per pair
    }
  }
  return table;
}`;
