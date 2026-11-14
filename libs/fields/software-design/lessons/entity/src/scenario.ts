import { lineRange, createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";

/** Line numbers refer to customer.ts, the file the lesson displays and runs. */
const LINES = { customer: lineRange(2, 6), change: lineRange(8, 11), equals: lineRange(18, 20) };

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "service", label: "ProfileService", kind: "client", x: 12, y: 50, members: ["updateProfile()"] },
      { id: "a", label: "Customer", kind: "object", x: 48, y: 22, members: ["id: 7", "email: dana@old.com"] },
      { id: "b", label: "Customer", kind: "object", x: 48, y: 78, members: ["id: 7", "email: dana@new.com"] },
      { id: "c", label: "Customer", kind: "object", x: 86, y: 50, members: ["id: 8", "email: dana@new.com"] },
    ],
    [
      { id: "service-a", from: "service", to: "a", kind: "uses" },
      { id: "a-b", from: "a", to: "b", kind: "uses", label: "equals?" },
      { id: "b-c", from: "b", to: "c", kind: "uses", label: "equals?" },
    ],
  );
  frame.hidden = ["b", "c"];

  frame.marks = { a: "focus" };
  rec.step(frame, "A Customer has an id, 7, and some details that can change, like the email. The id is what makes it this customer.", LINES.customer);

  frame.marks = { service: "focus", a: "focus", "service-a": "focus" };
  frame.message = { edge: "service-a", label: "changeEmail(dana@new.com)" };
  rec.step(frame, "Dana changes their email. The service asks the customer to change it, and the customer checks it looks like an email.", LINES.change);

  frame.marks = { a: "change" };
  frame.message = undefined;
  rec.step(frame, "The email is different now, but nobody would say this is a new customer. It is the same person, with the same id.", LINES.change);

  frame.hidden = ["c"];
  frame.marks = { a: "focus", b: "change", "a-b": "focus" };
  rec.step(frame, "Later the repository loads customer 7 again. It is a second object in memory, holding the new email.", LINES.customer);

  frame.marks = { a: "settled", b: "settled", "a-b": "settled" };
  frame.message = { edge: "a-b", label: "true", reverse: true };
  rec.step(frame, "Are they the same customer? Yes. equals() compares only the ids, not the other details.", LINES.equals);

  frame.hidden = [];
  frame.marks = { b: "focus", c: "focus", "b-c": "focus" };
  frame.message = { edge: "b-c", label: "false", reverse: true };
  rec.step(frame, "Another customer, id 8, has exactly the same email. Different id, so a different customer, even with identical details.", LINES.equals);

  frame.marks = { a: "accent", b: "accent", c: "accent" };
  frame.message = undefined;
  rec.step(frame, "An entity is its identity. Its details change over time and it stays the same thing, so compare entities by id.", LINES.equals);

  return rec.done();
}
