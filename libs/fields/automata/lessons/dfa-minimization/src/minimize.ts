import type { Dfa } from "@cs/automata-shared";

export type Groups = string[][];

/** One thing the refinement did, in order: the timeline turns each into a step. */
export type RefineEvent =
  | { kind: "start"; groups: Groups }
  | { kind: "check"; groups: Groups; group: string[]; symbol: string; targets: Record<string, number>; split?: Groups }
  | { kind: "done"; groups: Groups };

const groupOf = (groups: Groups, state: string) => groups.findIndex((g) => g.includes(state));

/** States in first-seen order of their key. */
function groupBy(states: string[], key: (state: string) => number): string[][] {
  const buckets = new Map<number, string[]>();
  for (const state of states) buckets.set(key(state), [...(buckets.get(key(state)) ?? []), state]);
  return [...buckets.values()];
}

/** Moore's partition refinement, as shown in ./source, reporting each check. */
export function minimize(dfa: Dfa, onEvent: (event: RefineEvent) => void = () => {}): Groups {
  let groups: Groups = [dfa.states.filter((s) => !dfa.accept.includes(s)), dfa.states.filter((s) => dfa.accept.includes(s))].filter((g) => g.length);
  onEvent({ kind: "start", groups });
  let split = true;
  while (split) {
    split = false;
    search: for (const group of groups) {
      if (group.length < 2) continue; // a group of one cannot split
      for (const symbol of dfa.alphabet) {
        const before = groups;
        const byTarget = groupBy(group, (s) => groupOf(before, dfa.delta[s]![symbol]!));
        const targets = Object.fromEntries(group.map((s) => [s, groupOf(before, dfa.delta[s]![symbol]!)]));
        if (byTarget.length > 1) {
          groups = groups.flatMap((g) => (g === group ? byTarget : [g]));
          onEvent({ kind: "check", groups: before, group, symbol, targets, split: groups });
          split = true;
          break search;
        }
        onEvent({ kind: "check", groups: before, group, symbol, targets });
      }
    }
  }
  onEvent({ kind: "done", groups });
  return groups;
}

/** The DFA with each group merged into one state, named by `name(group)`. */
export function merge(dfa: Dfa, groups: Groups, name: (group: string[]) => string): Dfa {
  const of = (state: string) => name(groups.find((g) => g.includes(state))!);
  return {
    states: groups.map(name),
    alphabet: dfa.alphabet,
    start: of(dfa.start),
    accept: groups.filter((g) => dfa.accept.includes(g[0]!)).map(name),
    delta: Object.fromEntries(groups.map((g) => [name(g), Object.fromEntries(dfa.alphabet.map((a) => [a, of(dfa.delta[g[0]!]![a]!)]))])),
  };
}
