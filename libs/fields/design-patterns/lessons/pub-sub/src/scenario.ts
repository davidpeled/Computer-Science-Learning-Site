import { createRecorder, lineRange, type DiagramFrame, type Timeline, diagramFrame } from "@cs/visualization";
import type { PatternProfile } from "@cs/design-patterns-shared";

export const profile: PatternProfile = {
  intent: "Let publishers send messages to a named topic on a broker, and subscribers receive the topics they asked for, with neither side knowing the other.",
  problem:
    "When an order is placed, the checkout must email the customer and record analytics. If checkout calls both services itself, it knows every part of the system that cares, and it must change every time a new one appears.",
  solution:
    "Add a go-between, an event bus. Checkout publishes 'order.placed' to it and moves on. The email and analytics services subscribed to that topic and the bus hands each of them the message.",
  participants: [
    { name: "EventBus (broker)", role: "Keeps handlers per topic. subscribe adds one, publish calls every handler of that topic. It is the only thing both sides know." },
    { name: "Publisher", role: "Sends a message to a topic. It does not know who, if anyone, is listening." },
    { name: "Subscribers", role: "Each registers a handler for the topics it cares about, and ignores the rest." },
    { name: "Topic", role: "The name that connects them, such as 'order.placed'. It is the contract between the two sides." },
  ],
  useWhen: [
    "Senders and receivers are in different parts of the app, or different teams, and should not import each other.",
    "Many different receivers react to the same event, and the set changes over time.",
    "Receivers care about some kinds of events and must not hear the others.",
  ],
  avoidWhen: [
    "The sender needs an answer or must know it was handled. A direct call returns a result, a published message does not.",
    "There is one sender and one receiver in the same module. A function call is easier to read and to follow in a debugger.",
  ],
  related: ["observer", "chain-of-responsibility"],
};

/** Line numbers below refer to pub-sub.ts, the file the lesson displays and runs. */
const LINES = {
  bus: lineRange(4, 5),
  subscribe: lineRange(7, 15),
  publish: lineRange(17, 19),
  lookup: 18,
};

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "checkout", label: "Checkout", kind: "client", x: 12, y: 50, members: ["publish(topic, order)"] },
      { id: "bus", label: "EventBus", kind: "class", x: 45, y: 50, members: ["subscribe(topic, fn)", "publish(topic, msg)"] },
      { id: "email", label: "EmailService", kind: "class", x: 86, y: 18, members: ["'order.placed'"] },
      { id: "analytics", label: "Analytics", kind: "class", x: 86, y: 50, members: ["'order.placed'"] },
      { id: "warehouse", label: "Warehouse", kind: "class", x: 86, y: 82, members: ["'order.cancelled'"] },
    ],
    [
      { id: "checkout-bus", from: "checkout", to: "bus", kind: "uses" },
      { id: "bus-email", from: "bus", to: "email", kind: "uses" },
      { id: "bus-analytics", from: "bus", to: "analytics", kind: "uses" },
      { id: "bus-warehouse", from: "bus", to: "warehouse", kind: "uses" },
    ],
  );

  frame.marks = { checkout: "focus", bus: "focus" };
  rec.step(
    frame,
    "Checkout has news: an order was placed. Instead of calling the other services, it will tell the bus. The bus is the only thing everyone knows.",
    LINES.bus,
  );

  frame.marks = { bus: "focus", "bus-email": "change", "bus-analytics": "change", "bus-warehouse": "change", email: "focus", analytics: "focus", warehouse: "focus" };
  rec.step(
    frame,
    "Each service has subscribed, with a topic name and a handler. Email and Analytics chose 'order.placed'. Warehouse chose 'order.cancelled'.",
    LINES.subscribe,
  );

  frame.marks = { checkout: "focus", "checkout-bus": "focus", bus: "focus" };
  frame.message = { edge: "checkout-bus", label: "publish('order.placed', order)" };
  rec.step(frame, "Checkout publishes the order to the topic 'order.placed' and carries on. It does not wait or ask who is listening.", LINES.publish);

  frame.marks = { checkout: "settled", bus: "change", "bus-email": "focus", "bus-analytics": "focus", "bus-warehouse": "dim", warehouse: "dim" };
  frame.message = undefined;
  rec.step(
    frame,
    "The bus looks up the handlers for 'order.placed'. It finds two. The Warehouse chose a different topic, so it is skipped.",
    LINES.lookup,
  );

  frame.marks = { bus: "settled", "bus-email": "focus", email: "change", "bus-analytics": "focus", analytics: "focus", "bus-warehouse": "dim", warehouse: "dim" };
  frame.message = { edge: "bus-email", label: "order" };
  rec.step(frame, "The bus calls the email handler with the order, and a confirmation goes out.", LINES.lookup);

  frame.marks = { bus: "settled", "bus-email": "settled", email: "settled", "bus-analytics": "focus", analytics: "change", "bus-warehouse": "dim", warehouse: "dim" };
  frame.message = { edge: "bus-analytics", label: "order" };
  rec.step(frame, "Then the same order goes to the analytics handler, which records the sale.", LINES.lookup);

  frame.marks = { checkout: "settled", bus: "settled", email: "settled", analytics: "settled", "bus-email": "settled", "bus-analytics": "settled", "bus-warehouse": "dim", warehouse: "dim" };
  frame.message = undefined;
  rec.step(
    frame,
    "Checkout never learned who reacted, or how many. Remove the email service and it would still run unchanged.",
    LINES.publish,
  );

  frame.marks = { checkout: "settled", bus: "settled", email: "settled", analytics: "settled", warehouse: "accent", "bus-warehouse": "accent" };
  rec.step(
    frame,
    "A new need is one more subscribe call. Warehouse can also listen to 'order.placed' to reserve stock, and neither checkout nor the bus changes.",
    LINES.subscribe,
  );

  return rec.done();
}
