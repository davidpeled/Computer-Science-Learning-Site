import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { LUCKY, UNLUCKY, luckyWalks, recordMap, recordWalks, walk } from "./timeline";

describe("NL: reachability by guessing", () => {
  it("fails on the unlucky guesses and succeeds on the lucky ones", () => {
    expect(walk(UNLUCKY).ok).toBe(false);
    expect(walk(LUCKY).ok).toBe(true);
  });

  it("plays a walk the network really allows", () => {
    expect(luckyWalks()).toContainEqual(LUCKY);
    expect(() => walk(["s", "c"])).toThrow();
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of [...recordWalks(), ...recordMap()]) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
