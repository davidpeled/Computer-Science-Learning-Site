import type { Move, TransitionSystem } from "./transition-system";

/**
 * Locks for two threads, A and B, as transition systems. Each thread is idle ("i"), waiting ("w") or in the
 * critical section ("c"), the part of the code only one of them may be in. A move is one thread taking one step.
 */
export type Place = "i" | "w" | "c";

export interface LockState {
  a: Place;
  b: Place;
  /** Peterson's lock only: who goes first when both wait. */
  turn?: "a" | "b";
}

export const bothInside = (state: LockState) => state.a === "c" && state.b === "c";

const other = (me: "a" | "b") => (me === "a" ? "b" : "a");
const keyOf = (state: LockState) => state.a + state.b + (state.turn ?? "");

/** `step` says where one thread can go from a state, or null when it has to wait. */
function twoThreads(start: LockState, step: (state: LockState, me: "a" | "b") => LockState | null): TransitionSystem<LockState> {
  return {
    start,
    key: keyOf,
    moves: (state) =>
      (["a", "b"] as const).flatMap((me): Move<LockState>[] => {
        const to = step(state, me);
        return to ? [{ label: me.toUpperCase(), to }] : [];
      }),
  };
}

/**
 * A lock that looks first and takes second, in two separate steps: `while (busy) {}` and then `busy = true`.
 * Here "w" means the thread has seen the lock free but has not taken it yet, which is the bug.
 */
export const checkThenTake = twoThreads({ a: "i", b: "i" }, (state, me) => {
  if (state[me] === "i") return state[other(me)] === "c" ? null : { ...state, [me]: "w" };
  if (state[me] === "w") return { ...state, [me]: "c" };
  return { ...state, [me]: "i" };
});

/** A lock taken in one indivisible step: never two holders, but nothing decides who is next. */
export const plainLock = twoThreads({ a: "i", b: "i" }, (state, me) => {
  if (state[me] === "i") return { ...state, [me]: "w" };
  if (state[me] === "w") return state[other(me)] === "c" ? null : { ...state, [me]: "c" };
  return { ...state, [me]: "i" };
});

/**
 * Peterson's lock (1981): a thread that wants in also lets the other one go first. It may enter when the other
 * is not interested or has let it go first. Raising the flag and giving away the turn are one step here.
 */
export const petersonLock = twoThreads({ a: "i", b: "i", turn: "a" }, (state, me) => {
  const you = other(me);
  if (state[me] === "i") return { ...state, [me]: "w", turn: you };
  if (state[me] === "w") return state[you] === "i" || state.turn === me ? { ...state, [me]: "c" } : null;
  return { ...state, [me]: "i" };
});
