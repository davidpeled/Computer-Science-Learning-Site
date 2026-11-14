import { createRecorder, type Timeline } from "@/visualization";
import { diagramFrame, type DiagramFrame } from "../../domain/diagram-frame";

/**
 * Line numbers below refer to coffee.ts, the file the lesson displays and runs.
 * Layout: a zigzag, so five boxes fit side by side even on a phone. The question travels left to right
 * (outermost add-on first), and the price grows on the way back.
 */
const LINES = {
  interface: [1, 2, 3, 4],
  whip: 45,
  sugar: 33,
  milk: 21,
  espresso: 8,
};

export function recordCoffee(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "customer", label: "Customer", kind: "client", x: 10, y: 50 },
      { id: "whip", label: "Whip", kind: "class", x: 30, y: 22, members: ["cost()"] },
      { id: "sugar", label: "Sugar", kind: "class", x: 50, y: 78, members: ["cost()"] },
      { id: "milk", label: "Milk", kind: "class", x: 70, y: 22, members: ["cost()"] },
      { id: "espresso", label: "Espresso", kind: "class", x: 90, y: 78, members: ["cost()"] },
    ],
    [
      { id: "customer-whip", from: "customer", to: "whip", kind: "uses" },
      { id: "whip-sugar", from: "whip", to: "sugar", kind: "uses" },
      { id: "sugar-milk", from: "sugar", to: "milk", kind: "uses" },
      { id: "milk-espresso", from: "milk", to: "espresso", kind: "uses" },
    ],
  );

  rec.step(
    frame,
    "The order is a Whip around a Sugar around a Milk around an Espresso. Every box is a Drink: each has cost().",
    LINES.interface,
  );

  frame.marks = { customer: "focus", "customer-whip": "focus", whip: "focus" };
  frame.message = { edge: "customer-whip", label: "cost()" };
  rec.step(frame, "The customer asks the drink in their hand what it costs. They do not know it is four objects.", LINES.whip);

  frame.marks = { whip: "focus", "whip-sugar": "focus", sugar: "focus" };
  frame.message = { edge: "whip-sugar", label: "cost()" };
  rec.step(frame, "Whip does not know the price of coffee. It asks the drink it wraps, and adds its own part once it hears back.", LINES.whip);

  frame.marks = { sugar: "focus", "sugar-milk": "focus", milk: "focus" };
  frame.message = { edge: "sugar-milk", label: "cost()" };
  rec.step(frame, "Sugar does the same: ask the drink inside, then add.", LINES.sugar);

  frame.marks = { milk: "focus", "milk-espresso": "focus", espresso: "focus" };
  frame.message = { edge: "milk-espresso", label: "cost()" };
  rec.step(frame, "Milk asks the Espresso. The question has now reached the middle of the stack.", LINES.milk);

  frame.marks = { espresso: "settled", "milk-espresso": "settled", milk: "dim", sugar: "dim", whip: "dim" };
  frame.message = { edge: "milk-espresso", label: "$2.00", reverse: true };
  rec.step(frame, "Espresso is the only one that knows a real price, and it just answers: $2.00.", LINES.espresso);

  frame.marks = { milk: "change", "sugar-milk": "focus", "milk-espresso": "settled", espresso: "settled", sugar: "dim", whip: "dim" };
  frame.message = { edge: "sugar-milk", label: "$2.50", reverse: true };
  rec.step(frame, "Milk adds its 50 cents to what it heard and passes it outward: $2.50.", LINES.milk);

  frame.marks = { sugar: "change", "whip-sugar": "focus", milk: "settled", espresso: "settled", whip: "dim" };
  frame.message = { edge: "whip-sugar", label: "$2.60", reverse: true };
  rec.step(frame, "Sugar adds 10 cents: $2.60.", LINES.sugar);

  frame.marks = { whip: "change", "customer-whip": "focus", sugar: "settled", milk: "settled", espresso: "settled" };
  frame.message = { edge: "customer-whip", label: "$3.30", reverse: true };
  rec.step(frame, "Whip adds 70 cents: $3.30. Each layer added only its own part.", LINES.whip);

  frame.marks = { customer: "settled", whip: "settled", sugar: "settled", milk: "settled", espresso: "settled", "customer-whip": "settled" };
  frame.message = undefined;
  rec.step(frame, "The customer has $3.30. They asked one question and never needed to know which add-ons were in there.", LINES.whip);

  frame.marks = { customer: "settled", espresso: "settled", whip: "accent", sugar: "accent", milk: "accent" };
  rec.step(frame, "A new add-on is one more small class, and Espresso never changes. That is what Decorator buys you.", LINES.interface);

  return rec.done();
}
