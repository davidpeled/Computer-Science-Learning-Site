import { lineRange, createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";

/** Line numbers refer to money.ts, the file the lesson displays and runs. */
const LINES = { money: lineRange(2, 6), plus: lineRange(13, 16), equals: lineRange(18, 20), currency: 14 };

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "cart", label: "Cart", kind: "client", x: 12, y: 50, members: ["subtotal()"] },
      { id: "a", label: "Money", kind: "object", x: 46, y: 16, members: ["$20.00"] },
      { id: "b", label: "Money", kind: "object", x: 46, y: 50, members: ["$20.00"] },
      { id: "c", label: "Money", kind: "object", x: 46, y: 84, members: ["$5.00"] },
      { id: "d", label: "Money", kind: "object", x: 88, y: 30, members: ["$25.00"] },
      { id: "e", label: "Money", kind: "object", x: 88, y: 76, members: ["€5.00"] },
    ],
    [
      { id: "a-b", from: "a", to: "b", kind: "uses", label: "equals?" },
      { id: "a-c", from: "a", to: "c", kind: "uses", label: "plus" },
      { id: "c-d", from: "c", to: "d", kind: "creates" },
      { id: "a-e", from: "a", to: "e", kind: "uses", label: "plus" },
    ],
  );
  frame.hidden = ["d", "e"];

  frame.marks = { a: "focus", b: "focus" };
  rec.step(frame, "Two Money objects are made in different places. Each one holds an amount and a currency, and neither has an id.", LINES.money);

  frame.marks = { a: "settled", b: "settled", "a-b": "settled" };
  frame.message = { edge: "a-b", label: "true", reverse: true };
  rec.step(frame, "Are they equal? Yes. equals() compares the values. Two $20 bills are interchangeable, so nobody asks which is which.", LINES.equals);

  frame.hidden = ["e"];
  frame.marks = { a: "focus", c: "focus", "a-c": "focus" };
  frame.message = { edge: "a-c", label: "plus($5)" };
  rec.step(frame, "Adding $5 to $20. plus() never changes either object.", LINES.plus);

  frame.hidden = ["e"];
  frame.marks = { a: "dim", c: "dim", d: "change", "c-d": "change" };
  frame.message = undefined;
  rec.step(frame, "It returns a brand new Money, $25. The $20 and the $5 are exactly as they were, so nobody holding them is surprised.", LINES.plus);

  frame.hidden = [];
  frame.marks = { a: "focus", e: "focus", "a-e": "focus", d: "dim" };
  frame.message = { edge: "a-e", label: "plus(€5)" };
  rec.step(frame, "Adding euros to dollars makes no sense. The value object knows its own rule.", LINES.currency);

  frame.marks = { a: "settled", e: "change", "a-e": "change", d: "dim" };
  frame.message = { edge: "a-e", label: "throws", reverse: true };
  rec.step(frame, "It refuses. A Money can never exist in a wrong state, and no caller has to remember to check.", LINES.currency);

  frame.marks = { a: "accent", b: "accent", c: "accent", d: "accent" };
  frame.message = undefined;
  frame.hidden = ["e"];
  rec.step(frame, "A value object is defined by its values. It is immutable, compared by value, and its rules live inside it.", LINES.money);

  return rec.done();
}
