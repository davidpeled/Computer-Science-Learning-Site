import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf } from "@cs/data-structures-shared";
import { SOURCE } from "./source";

const at = (needle: string, nth = 1) => lineOf(SOURCE, needle, nth);

export const LINES = {
  node: [at("class ListNode"), at("public value"), at("public next")],
  start: at("let node = this.head"),
  check: at("while (node &&"),
  follow: at("node = node.next"),
  found: at("return node"),
  create: at("new ListNode(value, node.next)"),
  skip: at("node.next?.next"),
} as const;

/**
 * A linked list as a diagram: `head` points at A, A at B, B at C, C at null.
 * Find C by walking, insert X after A, then remove B by pointing past it.
 * Edges that do not exist yet are drawn `dim`; the node they would reach is hidden until it is created.
 */
export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "head", label: "head", kind: "client", x: 9, y: 28 },
      { id: "a", label: "A", kind: "object", x: 30, y: 28, members: ["next"] },
      { id: "b", label: "B", kind: "object", x: 52, y: 28, members: ["next"] },
      { id: "c", label: "C", kind: "object", x: 74, y: 28, members: ["next"] },
      { id: "end", label: "null", kind: "class", x: 93, y: 28 },
      { id: "x", label: "X", kind: "object", x: 41, y: 80, members: ["next"] },
    ],
    [
      { id: "head-a", from: "head", to: "a", kind: "uses" },
      { id: "a-b", from: "a", to: "b", kind: "uses" },
      { id: "b-c", from: "b", to: "c", kind: "uses" },
      { id: "c-end", from: "c", to: "end", kind: "uses" },
      { id: "a-x", from: "a", to: "x", kind: "uses" },
      { id: "x-b", from: "x", to: "b", kind: "uses" },
      { id: "x-c", from: "x", to: "c", kind: "uses" },
    ],
  );
  frame.hidden = ["x"];

  rec.step(
    frame,
    "A linked list is a chain of nodes. Each node holds a value and one link, next, to the node after it. The list itself only remembers head, the first node. The last link is null.",
    LINES.node,
  );

  frame.marks = { head: "focus", "head-a": "focus", a: "focus" };
  rec.step(frame, 'find("C") starts at head. There is no way to jump to C: the only way in is the first node, A.', LINES.start);

  frame.marks = { head: "settled", "head-a": "settled", a: "dim", "a-b": "focus", b: "focus" };
  rec.step(frame, "A is not C, so follow its next link to B.", LINES.follow);

  frame.marks = { head: "settled", "head-a": "settled", a: "settled", "a-b": "settled", b: "dim", "b-c": "focus", c: "focus" };
  rec.step(frame, "B is not C either. Follow next once more.", LINES.follow);

  frame.marks = { head: "settled", "head-a": "settled", a: "settled", "a-b": "settled", b: "settled", "b-c": "settled", c: "change" };
  rec.step(frame, "Found C after three hops. Looking something up costs a walk from the head: O(n).", LINES.found);

  frame.hidden = [];
  frame.marks = { a: "focus", b: "focus", x: "change", "x-b": "change", "a-x": "dim", "x-c": "dim" };
  rec.step(frame, "insertAfter(A, X) first creates X and points it at what A pointed at: X.next = B. Nothing has changed for the list yet.", LINES.create);

  frame.marks = { a: "focus", x: "change", "a-x": "change", "a-b": "dim", "x-b": "settled", "x-c": "dim" };
  rec.step(
    frame,
    "Then A.next is pointed at X. The old link from A to B is gone, and the list reads A, X, B, C. Only two links changed: no item moved.",
    LINES.create,
  );

  frame.marks = { a: "settled", x: "focus", b: "focus", c: "settled", "a-x": "settled", "x-b": "focus", "a-b": "dim", "x-c": "dim" };
  rec.step(frame, "Now remove B. removeAfter(X) needs the node before B, which is X. It works from there.", LINES.skip);

  frame.hidden = ["b"];
  frame.marks = { a: "settled", x: "focus", c: "focus", "a-x": "settled", "x-c": "change", "c-end": "settled" };
  rec.step(
    frame,
    "X.next is set to X.next.next, which is C. B is skipped. Nothing points at B any more, so it is no longer part of the list and its memory can be reclaimed.",
    LINES.skip,
  );

  frame.hidden = ["b"];
  frame.marks = { head: "settled", a: "settled", x: "settled", c: "settled", "head-a": "settled", "a-x": "settled", "x-c": "settled", "c-end": "settled" };
  rec.step(
    frame,
    "The list is A, X, C. Inserting and removing took a couple of pointer changes, once you were standing at the right node. Finding that node is the part that costs a walk.",
    [LINES.create, LINES.skip],
  );

  return rec.done();
}
