/** Code beside the players. The `*_LINES` in timeline.ts point into it, and timeline.test.ts runs SEARCH_SOURCE. */
export const BROKEN_SOURCE = `let busy = false;

function useThePrinter() {
  while (busy) {}   // wait until the lock looks free
  busy = true;      // take it
  print();          // only one thread may be here
  busy = false;     // give it back
}`;

export const PETERSON_SOURCE = `const wants = { A: false, B: false };
let turn = "A";

function useThePrinter(me, other) {
  wants[me] = true;
  turn = other;                              // after you
  while (wants[other] && turn === other) {}  // wait
  print();                                   // only one thread may be here
  wants[me] = false;
}`;

export const SEARCH_SOURCE = `function findBad(start, movesFrom, isBad) {
  const cameFrom = new Map([[start, null]]);
  const todo = [start];
  for (const state of todo) {
    if (isBad(state)) return pathTo(state, cameFrom);
    for (const next of movesFrom(state)) {
      if (cameFrom.has(next)) continue; // seen before
      cameFrom.set(next, state);
      todo.push(next);
    }
  }
  return null; // every reachable state is fine
}`;
