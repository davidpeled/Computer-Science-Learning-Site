/** The search beside the second player. timeline.ts points into it, and timeline.test.ts runs it. */
export const REACH_SOURCE = `// The states from which some path leads to the goal: EF goal
function canReach(goal, states, movesFrom) {
  const yes = new Set(goal);
  while (true) {
    const more = states.filter((state) =>
      !yes.has(state) && movesFrom(state).some((next) => yes.has(next)));
    if (more.length === 0) return yes;
    for (const state of more) yes.add(state);
  }
}`;
