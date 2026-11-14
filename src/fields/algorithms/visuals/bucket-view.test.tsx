import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BucketViewStatic } from "./bucket-view";
import { record } from "../topics/bucket-sort/timeline";

/** Any step of the real lesson, rendered without a browser. */
const midRun = record().find((step) => step.frame.buckets.some((bucket) => bucket.items.length > 1))!.frame;

describe("BucketViewStatic", () => {
  const html = renderToStaticMarkup(<BucketViewStatic frame={midRun} />);

  it("draws one box and label per bucket, and one chip per item", () => {
    for (const bucket of midRun.buckets) expect(html).toContain(`>${bucket.label}<`);
    const items = [...midRun.input, ...midRun.buckets.flatMap((bucket) => bucket.items), ...midRun.output];
    for (const item of items) expect(html).toContain(`>${item.value}</div>`);
  });

  it("describes the state for screen readers", () => {
    expect(html).toMatch(/aria-label="Waiting: .*bucket 0–9: .*Sorted so far:/);
  });

  it("moves chips with transform only, never left or top", () => {
    const chips = html.match(/<div class="[^"]*tabular[^"]*"[^>]*style="[^"]*"/g) ?? [];
    expect(chips.length).toBeGreaterThan(0);
    for (const chip of chips) {
      expect(chip).toContain("transform:translate(");
      expect(chip).not.toMatch(/(?:^|;|")(left|top):/);
    }
  });
});
