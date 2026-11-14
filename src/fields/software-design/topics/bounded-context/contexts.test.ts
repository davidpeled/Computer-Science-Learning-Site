import { describe, expect, it } from "vitest";
import { Shipment, shipmentFrom } from "./contexts";
import source from "./contexts.ts?raw";
import { record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";
const at = (step: { line?: number | readonly number[] } | undefined) => [step?.line ?? []].flat().map(text).join("\n");

describe("bounded context code", () => {
  it("translates an Ordering message into Shipping's own words", () => {
    const shipment = shipmentFrom({ orderId: "42", buyerName: "Dana", deliveryStreet: "1 Main St" });
    expect(shipment).toBeInstanceOf(Shipment);
    expect(shipment.recipient).toBe("Dana");
    expect(shipment.address).toBe("1 Main St");
  });
});

describe("bounded context scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in contexts.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("highlights the code each step is talking about", () => {
    const step = (start: string) => timeline.find((s) => s.caption.startsWith(start));
    expect(at(step("It translates"))).toContain("new Shipment");
    expect(at(step("The contexts still need"))).toContain("OrderPlaced");
  });
});
