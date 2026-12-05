import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { recordMap, recordSolve, solve } from "./timeline";

describe("EXPTIME: solving a game backward", () => {
  it("labels every position and finds S a win", () => {
    const labels = Object.fromEntries(solve().map((l) => [l.id, l.result]));
    expect(labels).toEqual({ s: "win", p: "lose", q: "lose", r: "win", t: "win", u: "win", v: "lose", w: "lose" });
  });

  it("labels the end first and the start last", () => {
    const order = solve();
    expect(order.slice(0, 2).map((l) => l.id)).toEqual(["v", "w"]);
    expect(order.at(-1)!.id).toBe("s");
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of [...recordSolve(), ...recordMap()]) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
