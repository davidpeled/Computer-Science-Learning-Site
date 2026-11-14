import { describe, expect, it } from "vitest";
import { endpoints, restPoint, type Box } from "./geometry";

const box = (cx: number, cy: number): Box => ({ cx, cy, hw: 50, hh: 20 });
const edge = { from: "a", to: "b" };

describe("endpoints", () => {
  it("leaves one box and enters the other, with a small gap", () => {
    const seg = endpoints(edge, { a: box(100, 50), b: box(400, 50) })!;
    expect(seg.x1).toBeCloseTo(156);
    expect(seg.x2).toBeCloseTo(344);
    expect(seg.y1).toBeCloseTo(50);
    expect(seg.y2).toBeCloseTo(50);
  });

  it("works vertically and in reverse", () => {
    const boxes = { a: box(100, 50), b: box(100, 250) };
    const down = endpoints(edge, boxes)!;
    expect(down.y1).toBeCloseTo(76);
    expect(down.y2).toBeCloseTo(224);
    const up = endpoints(edge, boxes, true)!;
    expect(up.y1).toBeCloseTo(224);
    expect(up.y2).toBeCloseTo(76);
  });

  it("has nothing to draw for missing boxes or boxes on the same spot (no NaN)", () => {
    expect(endpoints(edge, { a: box(10, 10) })).toBeUndefined();
    expect(endpoints(edge, { a: box(10, 10), b: box(10, 10) })).toBeUndefined();
  });
});

describe("restPoint", () => {
  it("stops short of the target on a long edge", () => {
    const rest = restPoint({ x1: 0, y1: 0, x2: 400, y2: 0 }, "go()");
    expect(rest.y).toBeCloseTo(0);
    expect(rest.x).toBeCloseTo(400 - (4 * 6.6 + 22) / 2 - 8);
  });

  it("settles at the middle of a very short edge", () => {
    const rest = restPoint({ x1: 0, y1: 0, x2: 20, y2: 0 }, "setStrategy()");
    expect(rest.x).toBeCloseTo(10);
  });

  it("always lies on the segment, whatever its direction", () => {
    for (let i = 0; i < 200; i++) {
      const seg = { x1: Math.random() * 500, y1: Math.random() * 400, x2: Math.random() * 500, y2: Math.random() * 400 };
      const rest = restPoint(seg, "message()");
      const t = Math.abs(seg.x2 - seg.x1) > Math.abs(seg.y2 - seg.y1) ? (rest.x - seg.x1) / (seg.x2 - seg.x1) : (rest.y - seg.y1) / (seg.y2 - seg.y1);
      expect(t).toBeGreaterThanOrEqual(-1e-9);
      expect(t).toBeLessThanOrEqual(1 + 1e-9);
      expect(rest.x).toBeCloseTo(seg.x1 + t * (seg.x2 - seg.x1), 6);
      expect(rest.y).toBeCloseTo(seg.y1 + t * (seg.y2 - seg.y1), 6);
    }
  });
});
