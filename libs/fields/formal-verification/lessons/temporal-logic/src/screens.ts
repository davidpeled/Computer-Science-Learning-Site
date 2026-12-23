import type { Edge, StateSpot } from "@cs/formal-verification-shared";
import { drawSystem } from "@cs/formal-verification-shared";

/** An app as a map of its screens. X is a page that tells you your session has expired, and has no link on it. */
export const SCREENS = ["H", "L", "E", "S", "X"] as const;
export const SCREEN_NAMES: Record<string, string> = { H: "home", L: "the list", E: "the editor", S: "the saved page", X: "the expired page" };

export const LINKS: Edge[] = [
  { from: "H", to: "L", label: "open" },
  { from: "L", to: "H", label: "home" },
  { from: "L", to: "E", label: "edit" },
  { from: "E", to: "S", label: "save" },
  { from: "S", to: "L", label: "back" },
  { from: "E", to: "X", label: "expire" },
  { from: "X", to: "X", label: "reload" },
];
/** The fix: one link on the expired page. */
export const FIX: Edge = { from: "X", to: "H", label: "log in" };

const spots: Record<string, StateSpot> = {
  H: { label: "H", x: 14, y: 34 },
  L: { label: "L", x: 40, y: 34, badge: "above" },
  E: { label: "E", x: 68, y: 34, badge: "above" },
  S: { label: "S", x: 54, y: 78 },
  X: { label: "X", x: 88, y: 58, badge: "left" },
};
export const SCREEN_PICTURE = drawSystem([...LINKS, FIX], "H", spots, { "X>X": { loop: "below" }, "X>H": { bend: -34 } });

export const movesFrom = (links: readonly Edge[]) => (state: string) => links.filter((link) => link.from === state).map((link) => link.to);

/** EF goal, one round at a time: the states added in each round. The first round is the goal itself. */
export function reachRounds(goal: readonly string[], links: readonly Edge[]): string[][] {
  const rounds = [[...goal]];
  const yes = new Set(goal);
  const moves = movesFrom(links);
  for (;;) {
    const more = SCREENS.filter((state) => !yes.has(state) && moves(state).some((next) => yes.has(next)));
    if (more.length === 0) return rounds;
    more.forEach((state) => yes.add(state));
    rounds.push(more);
  }
}

/** AG EF goal: no path leads to a state that cannot get back to the goal. */
export function canAlwaysReturn(goal: readonly string[], links: readonly Edge[]): string[] {
  const yes = reachRounds(goal, links).flat();
  const lost = SCREENS.filter((state) => !yes.includes(state));
  const doomed = reachRounds(lost, links).flat();
  return SCREENS.filter((state) => !doomed.includes(state));
}
