import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@/visualization";

/**
 * Line numbers refer to order.ts, the file the lesson displays and runs. An array lists every
 * line to highlight (it is not a from-to range), hence `span`.
 * Layout: client on the left, then the repository, the root, and the parts inside the root.
 */
const span = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => from + i);
const LINES = {
  root: span(38, 41),
  find: span(73, 75),
  addLine: 45,
  check: span(51, 53),
  push: 54,
  line: span(26, 31),
  money: span(2, 4),
  save: span(76, 78),
  repo: 71,
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "checkout", label: "Checkout", kind: "client", x: 10, y: 50, members: ["addToCart()"] },
      { id: "repo", label: "OrderRepository", kind: "class", x: 38, y: 16, members: ["find(id)", "save(order)"] },
      { id: "order", label: "Order (root)", kind: "class", x: 52, y: 62, members: ["addLine()", "total ≤ $500"] },
      { id: "line", label: "OrderLine", kind: "object", x: 86, y: 30, members: ["product, quantity"] },
      { id: "money", label: "Money", kind: "object", x: 86, y: 82, members: ["cents"] },
    ],
    [
      { id: "checkout-repo", from: "checkout", to: "repo", kind: "uses" },
      { id: "checkout-order", from: "checkout", to: "order", kind: "uses" },
      { id: "checkout-line", from: "checkout", to: "line", kind: "uses", label: "no way in" },
      { id: "repo-order", from: "repo", to: "order", kind: "creates" },
      { id: "order-line", from: "order", to: "line", kind: "creates" },
      { id: "order-money", from: "order", to: "money", kind: "uses" },
    ],
  );
  frame.marks = { "checkout-line": "dim" };

  rec.step(
    frame,
    "An order is not one object. It is an Order with its lines and its prices, and one rule over all of them: the total is never above $500.",
    LINES.root,
  );

  frame.marks = { order: "accent", line: "accent", money: "accent", "order-line": "accent", "order-money": "accent", "checkout-line": "dim" };
  rec.step(
    frame,
    "Those parts form one aggregate. The Order is its root. It is the only part the rest of the code is allowed to talk to.",
    LINES.root,
  );

  frame.marks = { checkout: "focus", repo: "focus", "checkout-repo": "focus", "checkout-line": "dim" };
  frame.message = { edge: "checkout-repo", label: "find(42)" };
  rec.step(frame, "Checkout needs order 42. It asks the repository, which loads the whole aggregate and not a single line.", LINES.find);

  frame.marks = { repo: "settled", order: "focus", "repo-order": "focus", "checkout-line": "dim" };
  frame.message = { edge: "checkout-repo", label: "Order", reverse: true };
  rec.step(frame, "What comes back is the root. Checkout never receives an OrderLine.", LINES.find);

  frame.marks = { checkout: "focus", order: "focus", "checkout-order": "focus", "checkout-line": "dim" };
  frame.message = { edge: "checkout-order", label: "addLine(book, $20, 2)" };
  rec.step(frame, "Checkout adds a book. It sends the request to the root, as it is the only door.", LINES.addLine);

  frame.marks = { order: "focus", money: "focus", "order-money": "focus", "checkout-line": "dim" };
  frame.message = undefined;
  rec.step(
    frame,
    "Before changing anything, the root adds up the current total and the new line, as Money, and checks the $500 rule over the whole aggregate.",
    LINES.check,
  );

  frame.marks = { order: "settled", line: "change", "order-line": "change", "checkout-line": "dim" };
  rec.step(frame, "The rule holds, so the root creates the OrderLine and keeps it. Checkout holds nothing it could change later.", LINES.push);

  frame.marks = { checkout: "focus", line: "dim", "checkout-line": "change" };
  frame.message = { edge: "checkout-line", label: "line.quantity = 99" };
  rec.step(
    frame,
    "Suppose Checkout wants to reach into a line and change its quantity. It cannot: there is no reference to the line, so there is no way in.",
    LINES.line,
  );

  frame.marks = { checkout: "focus", order: "change", "checkout-order": "focus", "checkout-line": "dim" };
  frame.message = { edge: "checkout-order", label: "addLine(lamp, $480, 1)" };
  rec.step(
    frame,
    "A big lamp would push the total to $520. The root throws before changing the order. Checkout handles the rejection, leaving only the books to save.",
    LINES.check,
  );

  frame.marks = { checkout: "focus", repo: "focus", "checkout-repo": "focus", "checkout-line": "dim" };
  frame.message = { edge: "checkout-repo", label: "save(order)" };
  rec.step(frame, "Saving works through the whole root. This demo stores its live reference in a Map; a persistent adapter must save the aggregate atomically, using a transaction where needed.", LINES.save);

  frame.marks = { checkout: "settled", repo: "settled", order: "accent", line: "accent", money: "accent", "checkout-line": "dim" };
  frame.message = undefined;
  rec.step(
    frame,
    "Every change goes through the root, so the rule is checked in one place and the parts can never disagree. That is an aggregate: a consistency boundary.",
    LINES.root,
  );

  return rec.done();
}
