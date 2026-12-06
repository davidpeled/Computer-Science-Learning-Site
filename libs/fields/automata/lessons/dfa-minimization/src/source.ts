/** The code shown beside the refinement. The timeline runs the same algorithm (minimize in ./minimize) and a test checks the result. */
export const SOURCE = `function minimize(dfa: Dfa): string[][] {
  // Start with two groups: the states that do not accept, and those that do.
  let groups = [
    dfa.states.filter((s) => !dfa.accept.includes(s)),
    dfa.states.filter((s) => dfa.accept.includes(s)),
  ];
  let split = true;
  while (split) {
    split = false;
    search: for (const group of groups) {
      for (const symbol of dfa.alphabet) {
        // Which group does each state's arrow on this symbol lead to?
        const byTarget = groupBy(group, (s) => groupOf(groups, dfa.delta[s][symbol]));
        if (byTarget.length > 1) {
          // They disagree, so they cannot be equivalent: split the group.
          groups = groups.flatMap((g) => (g === group ? byTarget : [g]));
          split = true;
          break search;
        }
      }
    }
  }
  return groups; // no group splits any more: each one becomes a single state
}`;
