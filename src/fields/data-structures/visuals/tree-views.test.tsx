import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { treeFrame } from "../domain/tree-frame";
import { record as recordBinary, SHAPE as BINARY } from "../topics/binary-tree/timeline";
import { record as recordTree, SHAPE as GENERAL } from "../topics/tree/timeline";
import { TreeViewStatic } from "./tree-view";

describe("TreeViewStatic", () => {
  it("draws one node per shape node and one line per edge", () => {
    const html = renderToStaticMarkup(<TreeViewStatic shape={GENERAL} frame={treeFrame()} />);
    for (const node of GENERAL.nodes) expect(html).toContain(`>${node.label}</span>`);
    expect(html.match(/<line /g)).toHaveLength(GENERAL.nodes.length - 1);
  });

  it("draws binary nodes round and general nodes as rounded rectangles", () => {
    expect(renderToStaticMarkup(<TreeViewStatic shape={BINARY} frame={treeFrame()} />)).toContain("rounded-full");
    expect(renderToStaticMarkup(<TreeViewStatic shape={GENERAL} frame={treeFrame()} />)).not.toContain("rounded-full");
  });

  it("keeps hidden nodes in place but invisible, and still describes only the visible ones", () => {
    const first = recordTree()[0]!.frame;
    const html = renderToStaticMarkup(<TreeViewStatic shape={GENERAL} frame={first} />);
    expect(html.match(/opacity:0/g)!.length).toBeGreaterThanOrEqual(GENERAL.nodes.length - 1);
    expect(html).toContain('aria-label="A tree with 1 node, rooted at /."');
  });

  it("shows badges, and colors nodes with the shared marks", () => {
    const depth = recordTree().find((step) => step.frame.badges.button === "3")!.frame;
    const html = renderToStaticMarkup(<TreeViewStatic shape={GENERAL} frame={depth} />);
    expect(html).toContain(">3</span>");
    const focus = recordTree().find((step) => Object.values(step.frame.marks).includes("focus"))!.frame;
    expect(renderToStaticMarkup(<TreeViewStatic shape={GENERAL} frame={focus} />)).toContain("bg-viz-focus");
  });

  it("draws the strip of visited nodes only when it has a title", () => {
    const done = recordBinary("inorder").at(-1)!.frame;
    const without = renderToStaticMarkup(<TreeViewStatic shape={BINARY} frame={done} />);
    const withStrip = renderToStaticMarkup(<TreeViewStatic shape={BINARY} frame={done} strip="Visited" />);
    expect(without).not.toContain("Visited");
    expect(withStrip).toContain("Visited: D, B, E, A, F, C, G");
    expect(renderToStaticMarkup(<TreeViewStatic shape={BINARY} frame={treeFrame()} strip="Visited" />)).toContain("nothing yet");
  });

  it("makes every node a button when it can be selected, and a plain picture when it cannot", () => {
    const pick = renderToStaticMarkup(<TreeViewStatic shape={BINARY} frame={treeFrame()} onSelect={() => {}} />);
    expect(pick.match(/<button /g)).toHaveLength(BINARY.nodes.length);
    expect(renderToStaticMarkup(<TreeViewStatic shape={BINARY} frame={treeFrame()} />)).not.toContain("<button");
  });
});
