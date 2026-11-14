import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { QueueViewStatic } from "@cs/data-structures-shared";
import { record as recordQueue } from "./timeline";

/** A step of the real lessons where something is waiting, in the structure and already out. */
const busy = (steps: ReturnType<typeof recordQueue>) =>
  steps.find((step) => step.frame.waiting.length > 0 && step.frame.items.length > 1 && step.frame.done.length > 0)!.frame;

describe("QueueViewStatic", () => {
  const frame = busy(recordQueue());
  const html = renderToStaticMarkup(<QueueViewStatic frame={frame} />);

  it("draws one person per item, the counter, and the front and back tags", () => {
    for (const item of [...frame.waiting, ...frame.items, ...frame.done]) expect(html).toContain(`>${item.label}</span>`);
    expect(html).toContain("Counter");
    expect(html).toContain(">front<");
    expect(html).toContain(">back<");
  });

  it("describes the state for screen readers", () => {
    expect(html).toMatch(/aria-label="Arriving: .*Line, front to back: .*Served so far:/);
  });

  it("clips the stage so arrivals and departures happen off screen", () => {
    expect(html).toContain("overflow-hidden");
  });

  it("merges the tags when one person is alone in the line", () => {
    const alone = recordQueue().find((step) => step.frame.items.length === 1)!.frame;
    expect(renderToStaticMarkup(<QueueViewStatic frame={alone} />)).toContain("front · back");
  });
});
