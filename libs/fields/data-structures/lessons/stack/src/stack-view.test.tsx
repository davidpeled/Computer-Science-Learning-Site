import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StackViewStatic } from "@cs/data-structures-shared";
import { record as recordStack } from "./timeline";

/** A step of the real lessons where something is waiting, in the structure and already out. */
const busy = (steps: ReturnType<typeof recordStack>) =>
  steps.find((step) => step.frame.waiting.length > 0 && step.frame.items.length > 1 && step.frame.done.length > 0)!.frame;

describe("StackViewStatic", () => {
  const frame = busy(recordStack());
  const html = renderToStaticMarkup(<StackViewStatic frame={frame} />);

  it("draws one pancake per item, three plates and the top tag", () => {
    for (const item of [...frame.waiting, ...frame.items, ...frame.done]) expect(html).toContain(`>${item.label}</span>`);
    for (const caption of ["Waiting", "Stack", "Popped"]) expect(html).toContain(`>${caption}<`);
    expect(html).toContain("← top");
  });

  it("describes the state for screen readers", () => {
    expect(html).toMatch(/aria-label="Waiting to push: .*Stack, bottom to top: .*Popped so far:/);
  });

  it("moves pancakes with transform only, never left or top", () => {
    const moving = html.match(/<div class="absolute top-0 left-0"[^>]*style="[^"]*"/g) ?? [];
    expect(moving).toHaveLength(frame.waiting.length + frame.items.length + frame.done.length);
    for (const node of moving) {
      expect(node).toContain("transform:translate(");
      expect(node).not.toMatch(/(?:^|;|")(left|top):/);
    }
  });
});
