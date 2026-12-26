import { describe, expect, it } from "vitest";
import { traceScrollLeft } from "./trace-layout";

describe("traceScrollLeft", () => {
  // A box of 300 with row titles of 100, so cells are visible from 100 to 300.
  it("stays where it is when the cell is in view", () => {
    expect(traceScrollLeft(0, 300, 100, 120, 180)).toBe(0);
    expect(traceScrollLeft(50, 300, 100, 200, 260)).toBe(50);
  });

  it("scrolls right just far enough for a cell past the edge", () => {
    expect(traceScrollLeft(0, 300, 100, 420, 480)).toBe(180);
  });

  it("scrolls back for a cell hidden behind the row titles, and never below 0", () => {
    expect(traceScrollLeft(180, 300, 100, 160, 220)).toBe(60);
    expect(traceScrollLeft(180, 300, 100, 90, 150)).toBe(0);
  });
});
