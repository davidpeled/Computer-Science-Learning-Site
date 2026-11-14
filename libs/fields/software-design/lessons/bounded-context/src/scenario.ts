import { lineRange, createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";

/** Line numbers refer to contexts.ts, the file the lesson displays and runs. */
const LINES = { event: lineRange(2, 6), shipment: lineRange(9, 15), translate: lineRange(18, 20) };

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "ordering", label: "Ordering", kind: "class", x: 14, y: 50, members: ["Customer = buyer", "has a credit limit"] },
      { id: "event", label: "OrderPlaced", kind: "interface", x: 50, y: 50, members: ["orderId", "buyerName", "deliveryStreet"] },
      { id: "shipping", label: "Shipping", kind: "class", x: 86, y: 18, members: ["Recipient", "has an address"] },
      { id: "billing", label: "Billing", kind: "class", x: 86, y: 82, members: ["Customer = account", "has invoices"] },
    ],
    [
      { id: "publish", from: "ordering", to: "event", kind: "notifies" },
      { id: "to-shipping", from: "event", to: "shipping", kind: "notifies" },
      { id: "to-billing", from: "event", to: "billing", kind: "notifies" },
    ],
  );
  frame.hidden = ["event"];

  frame.marks = { ordering: "focus", shipping: "focus", billing: "focus" };
  rec.step(frame, "One business, three areas. Each uses the word customer, and each means something different by it.", LINES.shipment);

  frame.marks = { ordering: "accent", shipping: "accent", billing: "accent" };
  rec.step(frame, "Each area gets its own model, its own words and its own rules. That boundary is a bounded context. One shared Customer would be too big for all and right for none.", LINES.shipment);

  frame.hidden = [];
  frame.marks = { ordering: "focus", event: "focus", publish: "focus" };
  frame.message = { edge: "publish", label: "OrderPlaced" };
  rec.step(frame, "The contexts still need to talk. Ordering publishes a small, stable message with only what others need.", LINES.event);

  frame.marks = { event: "focus", shipping: "focus", "to-shipping": "focus", billing: "dim", "to-billing": "dim" };
  frame.message = { edge: "to-shipping", label: "OrderPlaced" };
  rec.step(frame, "Shipping receives it. It does not import Ordering's classes.", LINES.translate);

  frame.marks = { shipping: "change", event: "dim", billing: "dim", "to-shipping": "settled" };
  frame.message = undefined;
  rec.step(frame, "It translates the message into its own words: the buyer becomes a recipient, the street becomes an address.", LINES.translate);

  frame.marks = { shipping: "settled", billing: "focus", "to-billing": "focus", event: "dim" };
  frame.message = { edge: "to-billing", label: "OrderPlaced" };
  rec.step(frame, "Billing receives the same message and translates it in its own way, into an invoice for an account.", LINES.event);

  frame.marks = { ordering: "accent", shipping: "settled", billing: "settled", event: "accent" };
  frame.message = undefined;
  rec.step(frame, "Ordering can now change how it models a customer. Only the message is shared, so Shipping and Billing are untouched.", LINES.event);

  return rec.done();
}
