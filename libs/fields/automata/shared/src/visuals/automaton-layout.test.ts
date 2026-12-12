import { describe, expect, it } from "vitest";
import { AUTOMATON_H, AUTOMATON_R, AUTOMATON_W, automatonChartSpot, automatonEdgeId, automatonLayout } from "./automaton-layout";

const nums = (path: string) => [...path.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));

describe("automatonLayout", () => {
  it("places states by percent of the stage", () => {
    const layout = automatonLayout([{ id: "a", x: 25, y: 50 }], []);
    expect(layout.states).toEqual([{ id: "a", cx: AUTOMATON_W / 4, cy: AUTOMATON_H / 2, bx: AUTOMATON_W / 4, by: AUTOMATON_H / 2 + AUTOMATON_R + 13, anchor: "middle" }]);
    expect(layout.starts).toEqual([]);
  });

  it("runs a straight arrow from the edge of one state to the edge of the other, its label in the middle", () => {
    const layout = automatonLayout(
      [{ id: "a", x: 20, y: 50, start: true }, { id: "b", x: 80, y: 50 }],
      [{ from: "a", to: "b", label: "a" }],
    );
    const edge = layout.edges[0]!;
    expect(edge.id).toBe(automatonEdgeId("a", "b"));
    const [x0, y0] = nums(edge.path);
    expect(x0).toBeCloseTo(96 + AUTOMATON_R);
    expect(y0).toBeCloseTo(135);
    // The arrowhead's tip touches b.
    const [tipX, tipY] = nums(edge.head);
    expect(tipX).toBeCloseTo(384 - AUTOMATON_R);
    expect(tipY).toBeCloseTo(135);
    expect(edge.lx).toBeCloseTo(240);
    expect(edge.ly).toBeCloseTo(135);
    expect(layout.starts.map((s) => s.id)).toEqual(["a"]);
  });

  it("bows two arrows between the same states apart, each to its own side", () => {
    const layout = automatonLayout(
      [{ id: "a", x: 20, y: 50 }, { id: "b", x: 80, y: 50 }],
      [{ from: "a", to: "b", label: "a" }, { from: "b", to: "a", label: "b" }],
    );
    const [ab, ba] = layout.edges;
    expect(ab!.ly).toBeLessThan(135); // going right, it bows up
    expect(ba!.ly).toBeGreaterThan(135); // going left, it bows down
  });

  it("draws a loop on the chosen side", () => {
    const above = automatonLayout([{ id: "a", x: 50, y: 50 }], [{ from: "a", to: "a", label: "a" }]).edges[0]!;
    const below = automatonLayout([{ id: "a", x: 50, y: 50 }], [{ from: "a", to: "a", label: "a", loop: "below" }]).edges[0]!;
    expect(above.ly).toBeLessThan(135 - AUTOMATON_R);
    expect(below.ly).toBeGreaterThan(135 + AUTOMATON_R);
    expect(above.lx).toBeCloseTo(240);
  });

  it("moves a state's badge above it when a loop hangs below", () => {
    const [plain] = automatonLayout([{ id: "a", x: 50, y: 50 }], [{ from: "a", to: "a", label: "a" }]).states;
    const [moved] = automatonLayout([{ id: "a", x: 50, y: 50 }], [{ from: "a", to: "a", label: "a", loop: "below" }]).states;
    expect(plain!.by).toBeGreaterThan(135);
    expect(moved!.by).toBeLessThan(135);
    const [right] = automatonLayout([{ id: "a", x: 50, y: 50, badge: "right" }], []).states;
    expect(right).toMatchObject({ bx: 240 + AUTOMATON_R + 6, by: 135, anchor: "start" });
  });
});

describe("automatonChartSpot", () => {
  it("centres each CYK cell over the symbols it covers, the whole word on top and the word itself underneath", () => {
    expect(automatonChartSpot(4, 1, 0)).toEqual({ column: 1, span: 2, row: 4 });
    expect(automatonChartSpot(4, 1, 3)).toEqual({ column: 7, span: 2, row: 4 });
    expect(automatonChartSpot(4, 2, 1)).toEqual({ column: 4, span: 2, row: 3 });
    expect(automatonChartSpot(4, 4, 0)).toEqual({ column: 4, span: 2, row: 1 });
    expect(automatonChartSpot(4, 0, 2)).toEqual({ column: 5, span: 2, row: 5 });
  });
});
