import { describe, expect, it } from "vitest";
import { arrayFrame, clearMarks, markAt, swapItems, valuesOf } from "./array-frame";

describe("array frame helpers", () => {
  it("swaps items while keeping their identity", () => {
    const frame = arrayFrame([3, 1, 2]);
    const firstId = frame.items[0]!.id;
    swapItems(frame, 0, 1);
    expect(valuesOf(frame)).toEqual([1, 3, 2]);
    expect(frame.items[1]!.id).toBe(firstId);
  });

  it("clears transient marks but keeps settled ones", () => {
    const frame = arrayFrame([1, 2, 3]);
    markAt(frame, [0], "focus");
    markAt(frame, [2], "settled");
    clearMarks(frame);
    expect(frame.marks).toEqual({ i2: "settled" });
  });
});
