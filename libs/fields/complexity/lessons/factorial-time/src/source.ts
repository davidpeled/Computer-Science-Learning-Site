/** Code beside the visualization. `LINES` in timeline.ts look up their lines in it. */
export const SOURCE = `// Visit every stop once. Which order is the shortest drive?
function shortest(stops: Stop[], route: Stop[] = []): number {
  if (route.length === stops.length) return driveLength(route); // one full route
  let best = Infinity;
  for (const stop of stops) {
    if (route.includes(stop)) continue;          // already on this route
    best = Math.min(best, shortest(stops, [...route, stop]));
  }
  return best;
}`;
