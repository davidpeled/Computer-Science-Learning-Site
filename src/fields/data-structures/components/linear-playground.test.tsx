import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LinearPlayground } from "./linear-playground";

describe("LinearPlayground", () => {
  const labels = ["A", "B", "C"];

  it("starts with everything waiting and the words of its structure on the buttons", () => {
    const stack = renderToStaticMarkup(<LinearPlayground kind="stack" labels={labels} />);
    for (const word of ["push()", "pop()", "peek()", "Reset"]) expect(stack).toContain(word);
    expect(stack).toContain("Waiting to push: A, B, C. Stack, bottom to top: none.");
    const queue = renderToStaticMarkup(<LinearPlayground kind="queue" labels={labels} />);
    for (const word of ["enqueue()", "dequeue()", "peek()"]) expect(queue).toContain(word);
    expect(queue).toContain("Arriving: A, B, C. Line, front to back: none.");
  });

  it("only offers push while something is waiting", () => {
    expect(renderToStaticMarkup(<LinearPlayground kind="stack" labels={[]} />)).toMatch(/<button[^>]*\sdisabled=""[^>]*>push\(\)/);
    expect(renderToStaticMarkup(<LinearPlayground kind="stack" labels={labels} />)).not.toMatch(/\sdisabled=""/);
  });
});
