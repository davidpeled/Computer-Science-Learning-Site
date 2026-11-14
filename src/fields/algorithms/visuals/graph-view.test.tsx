import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { edgeKey, graphFrame } from "../domain/graph-frame";
import { record, SHAPE } from "../topics/greedy-algorithm/timeline";
import { GraphViewStatic } from "./graph-view";
import { graphLayout } from "./graph-layout";

describe("GraphViewStatic", () => {
  it("draws one node per node and one line and weight per edge", () => {
    const html = renderToStaticMarkup(<GraphViewStatic shape={SHAPE} frame={graphFrame()} />);
    for (const node of SHAPE.nodes) expect(html).toContain(`>${node.label}</span>`);
    expect(html.match(/<line /g)).toHaveLength(SHAPE.edges.length);
    for (const edge of SHAPE.edges) expect(html).toContain(`>${edge.weight}</span>`);
  });

  it("colors marked nodes and edges, and shows badges", () => {
    const step = record().find((s) => Object.values(s.frame.edgeMarks).includes("change"))!.frame;
    const html = renderToStaticMarkup(<GraphViewStatic shape={SHAPE} frame={step} />);
    expect(html).toContain("bg-viz-change");
    expect(html).toContain("stroke-viz-change");
    expect(html).toContain(">∞</span>");
  });

  it("keys edge marks the same way the layout names its edges", () => {
    const ids = graphLayout(SHAPE.nodes, SHAPE.edges).edges.map((edge) => edge.id);
    expect(SHAPE.edges.map((edge) => edgeKey(edge.from, edge.to))).toEqual(ids);
  });

  it("draws the strip only when it has a title", () => {
    const done = record().at(-1)!.frame;
    expect(renderToStaticMarkup(<GraphViewStatic shape={SHAPE} frame={done} />)).not.toContain("Settled");
    expect(renderToStaticMarkup(<GraphViewStatic shape={SHAPE} frame={done} strip="Settled" />)).toContain("Settled: A, B, C, F, E, D");
  });
});
