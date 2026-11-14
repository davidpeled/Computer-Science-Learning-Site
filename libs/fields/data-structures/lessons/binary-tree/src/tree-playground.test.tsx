import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TreePlayground } from "@cs/data-structures-shared";
import { SPARSE } from "./timeline";

describe("TreePlayground", () => {
  it("names the sides of a binary node, and the empty one", () => {
    const html = renderToStaticMarkup(<TreePlayground shape={SPARSE} initial="c" />);
    expect(html).toContain("Left · right");
    expect(html).toContain("empty · F");
  });
});
