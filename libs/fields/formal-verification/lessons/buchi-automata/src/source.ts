/** The search beside the second player. timeline.ts points into it, and timeline.test.ts runs it. */
export const SEARCH_SOURCE = `function findBrokenRun(start, movesFrom, isAccepting) {
  for (const state of reachableFrom(start, movesFrom)) {
    if (!isAccepting(state)) continue;
    const circle = findPath(state, state, movesFrom); // at least one move
    if (circle) return { wayIn: findPath(start, state, movesFrom), circle };
  }
  return null; // no run breaks the promise
}`;
