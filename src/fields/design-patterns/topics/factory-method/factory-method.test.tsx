import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Showroom } from "./arena";
import { placeOrder } from "./car-order";
import { Sedan, SedanDealership, SportsDealership, Truck, TruckDealership, type Car } from "./cars";
import source from "./cars.ts?raw";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("factory method lesson code", () => {
  it("each dealership builds its own kind of car through the same order()", () => {
    expect(new SedanDealership().order()).toMatch(/^Sedan:/);
    expect(new TruckDealership().order()).toMatch(/^Truck:/);
    expect(new SportsDealership().order()).toMatch(/^SportsCar:/);
  });

  it("the products all satisfy the Car interface", () => {
    const cars: Car[] = [new Sedan(), new Truck()];
    for (const car of cars) {
      expect(car.name().length).toBeGreaterThan(0);
      expect(car.drive().length).toBeGreaterThan(0);
    }
  });

  it("placeOrder reports the code and the receipt", () => {
    const sale = placeOrder("truck");
    expect(sale.expression).toContain("new TruckDealership()");
    expect(sale.receipt).toBe(new TruckDealership().order());
  });
});

describe("factory method views", () => {
  it("the showroom starts on the sedan dealership", () => {
    const html = renderToString(<Showroom />);
    expect(html).toContain("new SedanDealership()");
    expect(html).toContain("Sedan: ");
    expect(html).toContain('aria-pressed="true"');
  });
});

describe("factory method scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in cars.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("highlights the code each step is talking about", () => {
    const step = (start: string) => timeline.find((s) => s.caption.startsWith(start))!;
    const code = (s: { line?: number | readonly number[] }) =>
      [s.line ?? []].flat().map(text).join("\n");
    expect(code(step("So order() calls createCar()"))).toContain("this.createCar()");
    expect(code(step("TruckDealership answers"))).toContain("createCar");
    expect(code(step("TruckDealership answers"))).toContain("new Truck()");
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(5);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});
