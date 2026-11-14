import { describe, expect, it } from "vitest";
import { BUCKET_CHIP_H, BUCKET_CHIP_W, bucketLayout } from "./bucket-layout";

describe("bucket layout", () => {
  const layout = bucketLayout(["a", "b"], [["c", "d"], [], ["e"]], ["f"], 6);

  it("places every item exactly once", () => {
    expect(Object.keys(layout.places).sort()).toEqual(["a", "b", "c", "d", "e", "f"]);
  });

  it("stacks a pile from the bottom of its bucket, and keeps chips inside the box", () => {
    const box = layout.boxes[0]!;
    const first = layout.places.c!;
    const second = layout.places.d!;
    expect(second.y).toBeLessThan(first.y);
    for (const place of [first, second]) {
      expect(place.x).toBeGreaterThanOrEqual(box.x);
      expect(place.x + BUCKET_CHIP_W).toBeLessThanOrEqual(box.x + box.w);
      expect(place.y + BUCKET_CHIP_H).toBeLessThanOrEqual(box.y + box.h);
    }
  });

  it("keeps every chip on the stage", () => {
    for (const place of Object.values(layout.places)) {
      expect(place.x).toBeGreaterThanOrEqual(0);
      expect(place.x + BUCKET_CHIP_W).toBeLessThanOrEqual(100);
      expect(place.y + BUCKET_CHIP_H).toBeLessThanOrEqual(100);
    }
  });
});
