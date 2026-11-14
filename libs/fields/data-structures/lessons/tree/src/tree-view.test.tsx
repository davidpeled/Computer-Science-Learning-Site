import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { treeFrame, TreeViewStatic } from "@cs/data-structures-shared";
import { record, SHAPE as GENERAL } from "./timeline";

describe("TreeViewStatic", () => {
  it("draws one node per shape node and one line per edge", () => {
    const html = renderToStaticMarkup(<TreeViewStatic shape={GENERAL} frame={treeFrame()} />);
    for (const node of GENERAL.nodes) expect(html).toContain(`>${node.label}</span>`);
    expect(html.match(/<line /g)).toHaveLength(GENERAL.nodes.length - 1);
  });

  it("draws general nodes as rounded rectangles", () => {
    expect(renderToStaticMarkup(<TreeViewStatic shape={GENERAL} frame={treeFrame()} />)).not.toContain("rounded-full");
  });

  it("keeps hidden nodes in place but invisible, and still describes only the visible ones", () => {
    const first = record()[0]!.frame;
    const html = renderToStaticMarkup(<TreeViewStatic shape={GENERAL} frame={first} />);
    expect(html.match(/opacity:0/g)!.length).toBeGreaterThanOrEqual(GENERAL.nodes.length - 1);
    expect(html).toContain('aria-label="A tree with 1 node, rooted at /."');
  });

  it("shows badges, and colors nodes with the shared marks", () => {
    const depth = record().find((step) => step.frame.badges.button === "3")!.frame;
    const html = renderToStaticMarkup(<TreeViewStatic shape={GENERAL} frame={depth} />);
    expect(html).toContain(">3</span>");
    const focus = record().find((step) => Object.values(step.frame.marks).includes("focus"))!.frame;
    expect(renderToStaticMarkup(<TreeViewStatic shape={GENERAL} frame={focus} />)).toContain("bg-viz-focus");
  });
});
