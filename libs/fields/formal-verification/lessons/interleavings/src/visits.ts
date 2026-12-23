import type { Move, TransitionSystem } from "@cs/formal-verification-shared";

/** One request running countVisit: how many of its steps are done, and what it read. */
export interface Request {
  done: number;
  seen: number | null;
}

export interface VisitState {
  visits: number;
  a: Request;
  b: Request;
}

export type StepName = "lock" | "read" | "write";

/** The steps of each version. Nothing can come between the parts of one step. The locked version gives the lock back in the same step as its write. */
export const UNSAFE: readonly StepName[] = ["read", "write"];
export const LOCKED: readonly StepName[] = ["lock", "read", "write"];

export const isOver = (state: VisitState, steps: readonly StepName[]) => state.a.done === steps.length && state.b.done === steps.length;

/** Two requests that run `steps` at the same time, one step of either at a time, in any order. */
export function twoVisits(steps: readonly StepName[]): TransitionSystem<VisitState> {
  const holdsLock = (request: Request) => steps[0] === "lock" && request.done > 0 && request.done < steps.length;
  const move = (state: VisitState, me: "a" | "b"): VisitState | null => {
    const mine = state[me];
    const step = steps[mine.done];
    if (!step) return null;
    if (step === "lock" && holdsLock(state[me === "a" ? "b" : "a"])) return null;
    const done = mine.done + 1;
    if (step === "lock") return { ...state, [me]: { done, seen: null } };
    if (step === "read") return { ...state, [me]: { done, seen: state.visits } };
    // What it read no longer matters once it is written, so it is forgotten: two states that differ only in that are one.
    return { ...state, visits: mine.seen! + 1, [me]: { done, seen: null } };
  };
  const part = (request: Request) => `${request.done}${request.seen === null ? "" : `r${request.seen}`}`;
  return {
    start: { visits: 0, a: { done: 0, seen: null }, b: { done: 0, seen: null } },
    key: (state) => `v${state.visits}_${part(state.a)}_${part(state.b)}`,
    moves: (state) =>
      (["a", "b"] as const).flatMap((me): Move<VisitState>[] => {
        const to = move(state, me);
        return to ? [{ label: me.toUpperCase(), to }] : [];
      }),
  };
}

/** In how many orders two requests of `steps` steps each can run: choose which of the 2n turns are A's. */
export function orders(steps: number): bigint {
  let count = 1n;
  for (let i = 1n; i <= BigInt(steps); i++) count = (count * (BigInt(steps) + i)) / i;
  return count;
}

/** Every complete order of turns, such as "ABAB", with the number of visits it ends on. */
export function everyOrder(steps: readonly StepName[]): { order: string; visits: number }[] {
  const system = twoVisits(steps);
  const walk = (state: VisitState, order: string): { order: string; visits: number }[] => {
    const moves = system.moves(state);
    return moves.length === 0 ? [{ order, visits: state.visits }] : moves.flatMap((move) => walk(move.to, order + move.label));
  };
  return walk(system.start, "");
}
