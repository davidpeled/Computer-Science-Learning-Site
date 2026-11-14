import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { treeFrame, TreeViewStatic } from "@cs/data-structures-shared";
import { record, SHAPE as BINARY } from "./timeline";

describe("TreeViewStatic", () => {
  it("draws binary nodes round", () => {
    expect(renderToStaticMarkup(<TreeViewStatic shape={BINARY} frame={treeFrame()} />)).toContain("rounded-full");
  });

  it("draws the strip of visited nodes only when it has a title", () => {
    const done = record("inorder").at(-1)!.frame;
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
