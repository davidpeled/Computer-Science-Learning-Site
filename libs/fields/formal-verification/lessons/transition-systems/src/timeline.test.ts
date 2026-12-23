import { describe, expect, it } from "vitest";
import { checkAutomatonFrame } from "@cs/visualization";
import { bothInside, checkThenTake, explore, PETERSON_PICTURE, petersonLock, type LockState, type TransitionSystem } from "@cs/formal-verification-shared";
import { BROKEN_SOURCE, PETERSON_SOURCE, SEARCH_SOURCE } from "./source";
import { BROKEN_PICTURE, recordBroken, recordPeterson } from "./timeline";

describe("the search on the page", () => {
  const pathTo = (state: string, cameFrom: Map<string, string | null>) => {
    const path: string[] = [];
    for (let at: string | null = state; at !== null; at = cameFrom.get(at) ?? null) path.unshift(at);
    return path;
  };
  const findBad = new Function("pathTo", `${SEARCH_SOURCE}\nreturn findBad;`)(pathTo) as (start: string, moves: (state: string) => string[], isBad: (state: string) => boolean) => string[] | null;
  const run = (system: TransitionSystem<LockState>) => {
    const { states } = explore(system);
    return findBad(system.key(system.start), (key) => system.moves(states.get(key)!).map((move) => system.key(move.to)), (key) => bothInside(states.get(key)!));
  };

  it("finds the same bug as the player, and none in Peterson's lock", () => {
    expect(run(checkThenTake)).toHaveLength(explore(checkThenTake, bothInside).path!.length + 1);
    expect(run(petersonLock)).toBeNull();
  });
});

describe("the players", () => {
  it("fit the picture, point at real lines and read well", () => {
    for (const [shape, steps, source] of [
      [BROKEN_PICTURE, recordBroken(), BROKEN_SOURCE],
      [PETERSON_PICTURE, recordPeterson(), PETERSON_SOURCE],
    ] as const) {
      for (const step of steps) {
        checkAutomatonFrame(shape, step.frame);
        expect(step.caption).not.toMatch(/undefined|NaN/);
        for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(source.split("\n").length);
      }
    }
  });

  it("end on the bug, and on the proof", () => {
    expect(recordBroken().at(-1)!.frame).toMatchObject({ marks: { cc: "change" }, result: { accepted: false } });
    const last = recordPeterson().at(-1)!.frame;
    expect(last.result?.accepted).toBe(true);
    expect(Object.keys(last.marks)).toHaveLength(10);
  });
});
