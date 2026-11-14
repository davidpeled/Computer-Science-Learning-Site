import { describe, expect, it } from "vitest";
import { applyAction, idsOf, itemsById, labelList, linearFrame, type LinearKind } from "./linear-frame";

/** A frame with a, b, c in the structure (arrival order) and d still waiting. */
const setup = () => {
  let frame = linearFrame(["a", "b", "c", "d"]);
  for (let index = 0; index < 3; index++) frame = applyAction(frame, "stack", "add").frame;
  return frame;
};

describe("applyAction", () => {
  it("adds the next waiting item at the end and marks it change", () => {
    const { frame, item } = applyAction(linearFrame(["a", "b"]), "stack", "add");
    expect(item?.label).toBe("a");
    expect(frame.items.map((entry) => entry.label)).toEqual(["a"]);
    expect(frame.waiting.map((entry) => entry.label)).toEqual(["b"]);
    expect(frame.marks).toEqual({ [item!.id]: "change" });
  });

  it("removes the top of a stack and the front of a queue", () => {
    const stack = applyAction(setup(), "stack", "remove");
    expect(stack.item?.label).toBe("c");
    expect(stack.frame.done.map((entry) => entry.label)).toEqual(["c"]);
    const queue = applyAction(setup(), "queue", "remove");
    expect(queue.item?.label).toBe("a");
    expect(queue.frame.items.map((entry) => entry.label)).toEqual(["b", "c"]);
  });

  it("peek marks focus and changes nothing else", () => {
    for (const kind of ["stack", "queue"] as LinearKind[]) {
      const before = setup();
      const { frame, item } = applyAction(before, kind, "peek");
      expect(frame.items).toEqual(before.items);
      expect(frame.waiting).toEqual(before.waiting);
      expect(frame.done).toEqual(before.done);
      expect(frame.marks).toEqual({ [item!.id]: "focus" });
    }
  });

  it("clears earlier marks, and never changes the frame it was given", () => {
    const before = setup();
    before.marks = { stale: "accent" };
    const copy = structuredClone(before);
    const { frame } = applyAction(before, "stack", "peek");
    expect(frame.marks).not.toHaveProperty("stale");
    expect(before).toEqual(copy);
  });

  it("does nothing when the structure is empty (pop and peek)", () => {
    for (const action of ["remove", "peek"] as const) {
      const empty = linearFrame(["a"]);
      const { frame, item } = applyAction(empty, "stack", action);
      expect(item).toBeUndefined();
      expect(frame).toEqual(empty);
    }
  });

  it("does nothing when nothing is waiting (push)", () => {
    const full = setup();
    const done = applyAction(applyAction(full, "stack", "add").frame, "stack", "add");
    expect(done.item).toBeUndefined();
  });
});

describe("frame helpers", () => {
  it("lists items in a stable id order, and reads ids and labels", () => {
    const frame = applyAction(linearFrame(["x", "y", "z"]), "queue", "add").frame;
    expect(itemsById(frame).map((item) => item.id)).toEqual(["i0", "i1", "i2"]);
    expect(idsOf(frame.items)).toEqual(["i0"]);
    expect(labelList(frame.waiting)).toBe("y, z");
    expect(labelList([])).toBe("none");
  });
});
