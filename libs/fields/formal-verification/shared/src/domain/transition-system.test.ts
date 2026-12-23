import { describe, expect, it } from "vitest";
import { bothInside, checkThenTake, petersonLock, plainLock } from "./mutex";
import { explore, findLasso } from "./transition-system";

describe("explore", () => {
  it("finds the shortest way to two threads inside a check-then-take lock", () => {
    const found = explore(checkThenTake, bothInside);
    expect(found.path?.map((edge) => edge.label)).toHaveLength(4);
    expect(found.path?.at(-1)?.to).toBe("cc");
  });

  it("proves both real locks safe by visiting every state", () => {
    expect(explore(plainLock, bothInside)).toMatchObject({ path: null });
    expect(explore(plainLock).states.size).toBe(8);
    const peterson = explore(petersonLock, bothInside);
    expect(peterson.path).toBeNull();
    expect(peterson.states.size).toBe(10);
    expect(peterson.edges).toHaveLength(16);
  });
});

describe("findLasso", () => {
  it("starves a thread behind the plain lock, and never behind Peterson's", () => {
    const starved = findLasso(plainLock, (state) => state.a === "w")!;
    expect(starved.loop.every((edge) => edge.label === "B")).toBe(true);
    expect(starved.loop[0]!.from).toBe(starved.loop.at(-1)!.to);
    expect(starved.stem.at(-1)?.to).toBe(starved.loop[0]!.from);
    expect(findLasso(petersonLock, (state) => state.a === "w")).toBeNull();
    expect(findLasso(petersonLock, (state) => state.b === "w")).toBeNull();
  });
});
