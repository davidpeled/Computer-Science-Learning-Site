import { describe, expect, it } from "vitest";
import { PERSON_W, queueLayout, stackLayout } from "./linear-layout";

describe("stackLayout", () => {
  const layout = stackLayout(["w0", "w1"], ["a", "b", "c"], ["d0"]);

  it("places every id exactly once", () => {
    expect(Object.keys(layout.places).sort()).toEqual(["a", "b", "c", "d0", "w0", "w1"]);
  });

  it("stacks upward: each pancake sits above and in front of the one below, in one column", () => {
    const { a, b, c } = layout.places;
    expect(b!.y).toBeLessThan(a!.y);
    expect(c!.y).toBeLessThan(b!.y);
    expect(c!.z).toBeGreaterThan(b!.z);
    expect(b!.z).toBeGreaterThan(a!.z);
    expect(new Set([a!.x, b!.x, c!.x]).size).toBe(1);
  });

  it("keeps the waiting pile left of the stack and the popped pile right of it", () => {
    expect(layout.places.w0!.x).toBeLessThan(layout.places.a!.x);
    expect(layout.places.d0!.x).toBeGreaterThan(layout.places.a!.x);
  });

  it("shows the next pancake to push on top of the waiting pile", () => {
    expect(layout.places.w0!.y).toBeLessThan(layout.places.w1!.y);
  });

  it("tags the top pancake, and nothing while empty", () => {
    expect(layout.top?.y).toBe(layout.places.c!.y);
    expect(stackLayout(["w0"], [], []).top).toBeNull();
  });

  it("squeezes a tall stack instead of leaving the stage", () => {
    const ids = Array.from({ length: 20 }, (_, index) => `p${index}`);
    expect(Math.min(...Object.values(stackLayout([], ids, []).places).map((place) => place.y))).toBeGreaterThanOrEqual(0);
  });
});

describe("queueLayout", () => {
  const layout = queueLayout(["w0", "w1"], ["a", "b", "c"], ["d0"]);

  it("lines people up left to right, front first, all on the same floor", () => {
    const { a, b, c } = layout.places;
    expect(a!.x).toBeLessThan(b!.x);
    expect(b!.x).toBeLessThan(c!.x);
    expect(new Set([a!.y, b!.y, c!.y]).size).toBe(1);
  });

  it("keeps the line inside the stage even when it is long", () => {
    const ids = Array.from({ length: 8 }, (_, index) => `p${index}`);
    const last = queueLayout([], ids, []).places.p7!;
    expect(last.x + PERSON_W).toBeLessThanOrEqual(100);
  });

  it("waits outside on the right and leaves through the counter on the left", () => {
    expect(layout.places.w0!.x).toBeGreaterThanOrEqual(100);
    expect(layout.places.w1!.x).toBeGreaterThan(layout.places.w0!.x);
    expect(layout.places.d0!.x + PERSON_W).toBeLessThanOrEqual(0);
  });

  it("tags the front and the back, and nothing while empty", () => {
    expect(layout.front?.x).toBe(layout.places.a!.x);
    expect(layout.back?.x).toBe(layout.places.c!.x);
    const empty = queueLayout(["w0"], [], []);
    expect(empty.front).toBeNull();
    expect(empty.back).toBeNull();
  });
});
