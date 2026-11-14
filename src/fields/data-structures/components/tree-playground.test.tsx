import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SPARSE } from "../topics/binary-tree/timeline";
import { SHAPE } from "../topics/tree/timeline";
import { selectionFrame, TreePlayground } from "./tree-playground";

describe("selectionFrame", () => {
  it("marks the node focus, the way up accent and everything below settled", () => {
    expect(selectionFrame(SHAPE, "ui").marks).toEqual({ root: "accent", src: "accent", ui: "focus", button: "settled" });
  });

  it("marks nothing when nothing is picked", () => {
    expect(selectionFrame(SHAPE, null).marks).toEqual({});
  });
});

describe("TreePlayground", () => {
  it("asks for a click before anything is picked", () => {
    expect(renderToStaticMarkup(<TreePlayground shape={SHAPE} />)).toContain("Click any node");
  });

  it("explains the picked node", () => {
    const html = renderToStaticMarkup(<TreePlayground shape={SHAPE} initial="ui" />);
    for (const text of ["an inner node", "src", "Depth", "2 (steps down", "Height", "1 (steps down", "2 nodes", "/ → src → ui"]) expect(html).toContain(text);
  });

  it("names the sides of a binary node, and the empty one", () => {
    const html = renderToStaticMarkup(<TreePlayground shape={SPARSE} initial="c" />);
    expect(html).toContain("Left · right");
    expect(html).toContain("empty · F");
  });
});
