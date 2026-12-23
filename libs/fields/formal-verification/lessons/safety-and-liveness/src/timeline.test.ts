import { describe, expect, it } from "vitest";
import { checkAutomatonFrame } from "@cs/visualization";
import { bothInside, explore, PETERSON_PICTURE, PLAIN_LOCK_PICTURE, petersonLock, plainLock } from "@cs/formal-verification-shared";
import { aWaits, longestPath, recordFair, recordPlain } from "./timeline";

describe("the two promises", () => {
  it("both locks are safe", () => {
    for (const lock of [plainLock, petersonLock]) expect([...explore(lock).states.values()].some(bothInside)).toBe(false);
  });

  it("only the plain lock can keep A waiting forever", () => {
    const among = (lock: typeof plainLock) => {
      const { states, edges } = explore(lock);
      return edges.filter((edge) => aWaits(states.get(edge.from)!) && aWaits(states.get(edge.to)!));
    };
    expect(() => longestPath(among(plainLock))).toThrow(/circle/);
    expect(among(petersonLock).every((edge) => edge.label === "B")).toBe(true);
    expect(longestPath(among(petersonLock))).toHaveLength(3);
  });

  it("B enters once at most while A waits at Peterson's lock", () => {
    const { states, edges } = explore(petersonLock);
    const among = edges.filter((edge) => aWaits(states.get(edge.from)!) && aWaits(states.get(edge.to)!));
    expect(longestPath(among).filter((edge) => states.get(edge.to)!.b === "c")).toHaveLength(1);
  });
});

describe("the players", () => {
  it("fit the pictures and read well", () => {
    for (const [shape, steps] of [
      [PLAIN_LOCK_PICTURE, recordPlain()],
      [PETERSON_PICTURE, recordFair()],
    ] as const) {
      for (const step of steps) {
        checkAutomatonFrame(shape, step.frame);
        expect(step.caption).not.toMatch(/undefined|NaN/);
      }
    }
    expect(recordPlain().at(-1)!.frame.result?.accepted).toBe(false);
    expect(recordFair().at(-1)!.frame.result?.accepted).toBe(true);
  });
});
