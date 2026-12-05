import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CheckoutFacade, type Order } from "./checkout";
import source from "./checkout.ts?raw";
import Lesson from "./lesson";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";
const order: Order = { sku: "mug-01", qty: 1, cents: 1200, card: "tok_visa", address: "1 Main St", email: "ana@example.com" };

describe("facade lesson code", () => {
  it("places an order through every part, in order", () => {
    const checkout = new CheckoutFacade();
    const receipt = checkout.placeOrder(order);
    expect(receipt).toEqual({ ok: true, charge: "ch_1", tracking: "TRK-MUG-01-9" });
    expect(checkout.payments.charges).toEqual(["ch_1 tok_visa 1200"]);
    expect(checkout.mailer.sent).toEqual(["ana@example.com: shipped, tracking TRK-MUG-01-9"]);
  });

  it("stops before charging when the stock runs out", () => {
    const checkout = new CheckoutFacade();
    expect(checkout.placeOrder({ ...order, qty: 4 })).toEqual({ ok: false, reason: "Out of stock" });
    expect(checkout.payments.charges).toEqual([]);
    expect(checkout.mailer.sent).toEqual([]);
  });
});

describe("facade scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in checkout.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
    }
  });

  it("highlights each call the facade makes", () => {
    const highlighted = timeline.map((s) => [s.line ?? []].flat().map(text).join("\n"));
    for (const code of ["inventory.reserve", "payments.charge", "shipping.schedule", "mailer.sendReceipt"]) {
      expect(highlighted.some((h) => h.includes(code)), `no step highlights ${code}`).toBe(true);
    }
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("facade lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
