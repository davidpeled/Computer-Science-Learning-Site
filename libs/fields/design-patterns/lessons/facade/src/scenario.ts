import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import { lineOf, type PatternProfile } from "@cs/design-patterns-shared";
import source from "./checkout.ts?raw";

export const profile: PatternProfile = {
  intent: "Put one simple interface in front of a group of classes, so callers ask for an outcome instead of driving every part.",
  problem:
    "Placing an order means reserving stock, charging the card, booking shipping and emailing a receipt, in that order, and stopping if stock runs out. If the checkout page, the mobile API and the admin tool each do those steps, they each know four classes and one of them will get the order wrong.",
  solution:
    "Add a CheckoutFacade with one method, placeOrder. It knows the parts and the sequence. Callers make one call and get a receipt. The parts stay as they were, still usable directly when someone needs the detail.",
  participants: [
    { name: "Facade (CheckoutFacade)", role: "Offers a few high-level methods and turns each into the right calls on the parts, in the right order." },
    { name: "Subsystem classes (Inventory, Payments, Shipping, Mailer)", role: "Do the real work. They do not know the facade exists." },
    { name: "Client (checkout page, mobile API)", role: "Calls the facade instead of the parts, so it depends on one class instead of four." },
  ],
  useWhen: [
    "Callers keep repeating the same sequence of calls across several classes.",
    "You want a clear entry point to a subsystem, such as a library, a module or a legacy area, so the rest of the code depends on less.",
    "You want to change how the parts work together without touching every caller.",
  ],
  avoidWhen: [
    "There is only one class behind it. Then the facade is just an extra layer.",
    "It starts collecting every method of every part. A facade that grows into a god object hides nothing.",
  ],
  related: ["adapter"],
};

const LINES = {
  parts: [lineOf(source, "export class Inventory"), lineOf(source, "export class Payments"), lineOf(source, "export class Shipping"), lineOf(source, "export class Mailer")],
  facade: [lineOf(source, "export class CheckoutFacade"), lineOf(source, "placeOrder(order: Order): Receipt")],
  reserve: lineOf(source, "if (!this.inventory.reserve"),
  stock: lineOf(source, "this.stock[sku]! -= qty"),
  charge: lineOf(source, "const charge = this.payments.charge"),
  ship: lineOf(source, "const tracking = this.shipping.schedule"),
  mail: lineOf(source, "this.mailer.sendReceipt(order.email"),
  done: lineOf(source, "return { ok: true, charge, tracking }"),
};

const PARTS = ["inventory", "payments", "shipping", "mailer"] as const;

export function record(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const frame = diagramFrame(
    [
      { id: "page", label: "Checkout page", kind: "client", x: 11, y: 50, members: ["buy()"] },
      { id: "facade", label: "CheckoutFacade", kind: "class", x: 42, y: 50, members: ["placeOrder(order)"] },
      { id: "inventory", label: "Inventory", kind: "class", x: 82, y: 12, members: ["reserve(sku, qty)"] },
      { id: "payments", label: "Payments", kind: "class", x: 82, y: 38, members: ["charge(card, cents)"] },
      { id: "shipping", label: "Shipping", kind: "class", x: 82, y: 63, members: ["schedule(address, sku)"] },
      { id: "mailer", label: "Mailer", kind: "class", x: 82, y: 88, members: ["sendReceipt(email, trk)"] },
    ],
    [
      { id: "page-facade", from: "page", to: "facade", kind: "uses" },
      ...PARTS.map((part) => ({ id: `facade-${part}`, from: "facade", to: part, kind: "uses" as const })),
    ],
  );

  frame.marks = { inventory: "focus", payments: "focus", shipping: "focus", mailer: "focus", facade: "dim", page: "dim" };
  rec.step(
    frame,
    "Four parts of the shop, each with its own job and its own methods. Placing an order needs all four, in the right order, and must stop if the stock runs out.",
    LINES.parts,
  );

  frame.marks = { facade: "accent", page: "dim" };
  rec.step(frame, "CheckoutFacade knows the parts and the sequence, and offers one method: placeOrder.", LINES.facade);

  frame.marks = { page: "focus", "page-facade": "focus", facade: "focus" };
  frame.message = { edge: "page-facade", label: "placeOrder(mug ×1)" };
  rec.step(frame, "The checkout page asks for what it wants: place this order. It does not know there are four steps.", LINES.facade);

  frame.marks = { facade: "focus", "facade-inventory": "focus", inventory: "change" };
  frame.message = { edge: "facade-inventory", label: "reserve(mug-01, 1)" };
  rec.step(frame, "Step one: reserve the mug. There are 3 in stock, so it succeeds and 2 are left. If it had failed, the facade would stop here and charge nobody.", [LINES.reserve, LINES.stock]);

  frame.marks = { inventory: "settled", "facade-inventory": "settled", facade: "focus", "facade-payments": "focus", payments: "change" };
  frame.message = { edge: "facade-payments", label: "charge(card, 1200)" };
  rec.step(frame, "Only then is the card charged, $12.00. The order of these calls is a rule of the business, and now it is written down in one place.", LINES.charge);

  frame.marks = { inventory: "settled", payments: "settled", "facade-inventory": "settled", "facade-payments": "settled", facade: "focus", "facade-shipping": "focus", shipping: "change" };
  frame.message = { edge: "facade-shipping", label: "schedule(address, mug-01)" };
  rec.step(frame, "Shipping books the parcel and hands back a tracking number.", LINES.ship);

  frame.marks = { inventory: "settled", payments: "settled", shipping: "settled", "facade-inventory": "settled", "facade-payments": "settled", "facade-shipping": "settled", facade: "focus", "facade-mailer": "focus", mailer: "change" };
  frame.message = { edge: "facade-mailer", label: "sendReceipt(email, TRK…)" };
  rec.step(frame, "The mailer sends the receipt with that tracking number.", LINES.mail);

  frame.marks = { ...Object.fromEntries(PARTS.flatMap((part) => [[part, "settled"], [`facade-${part}`, "settled"]])), facade: "settled", page: "settled", "page-facade": "settled" };
  frame.message = { edge: "page-facade", label: "receipt", reverse: true };
  rec.step(frame, "The page gets one receipt back: the charge id and the tracking number. Four classes did the work; it made one call.", LINES.done);

  frame.marks = { page: "settled", facade: "accent", "page-facade": "settled" };
  frame.message = undefined;
  rec.step(
    frame,
    "The mobile API and the admin tool call the same placeOrder. Changing the sequence, say to ship before emailing, is one edit in the facade. The parts are still there for anyone who needs them directly.",
    LINES.facade,
  );

  return rec.done();
}
