import { describe, expect, it } from "vitest";
import { graphEdgeId, graphLayout } from "./graph-layout";

describe("graphLayout", () => {
  it("runs each edge between its nodes and puts the weight at the midpoint", () => {
    const layout = graphLayout(
      [{ id: "a", x: 10, y: 20 }, { id: "b", x: 50, y: 60 }],
      [{ from: "a", to: "b" }],
    );
    expect(layout.edges).toEqual([{ id: graphEdgeId("a", "b"), from: "a", to: "b", x1: 10, y1: 20, x2: 50, y2: 60, mx: 30, my: 40 }]);
  });

  it("makes nodes circles on screen", () => {
    const layout = graphLayout([], []);
    const [w, h] = layout.ratio.split(" / ").map(Number);
    expect((layout.nodeW / 100) * w!).toBeCloseTo((layout.nodeH / 100) * h!);
  });
});
