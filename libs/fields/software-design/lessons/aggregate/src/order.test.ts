import { describe, expect, it } from "vitest";
import { Money, Order, InMemoryOrderRepository } from "./order";
import source from "./order.ts?raw";
import { record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("order aggregate code", () => {
  it("adds lines through the root and totals them", () => {
    const order = new Order("1");
    order.addLine("book", Money.of(20), 2);
    expect(order.total.cents).toBe(4000);
    expect(order.lineCount).toBe(1);
  });

  it("refuses a line that would break the $500 rule, and stays unchanged", () => {
    const order = new Order("1");
    order.addLine("book", Money.of(20), 2);
    expect(() => order.addLine("lamp", Money.of(480), 1)).toThrow(/\$500/);
    expect(order.total.cents).toBe(4000);
    expect(order.lineCount).toBe(1);
  });

  it.each([NaN, Infinity, -Infinity, -1, Number.MAX_VALUE])(
    "rejects invalid price %s without changing the aggregate",
    (amount) => {
      const order = new Order("1");
      order.addLine("book", Money.of(20), 2);
      expect(() => order.addLine("invalid", Money.of(amount), 1)).toThrow();
      expect(order.total.cents).toBe(4000);
      expect(order.lineCount).toBe(1);
      expect(() => order.addLine("lamp", Money.of(1000), 1)).toThrow(/\$500/);
    },
  );

  it.each([NaN, Infinity, -Infinity, -1, 0, 1.5, Number.MAX_SAFE_INTEGER + 1])(
    "rejects invalid quantity %s without changing the aggregate",
    (quantity) => {
      const order = new Order("1");
      order.addLine("book", Money.of(20), 2);
      expect(() => order.addLine("pen", Money.of(2), quantity)).toThrow(/Quantity/);
      expect(order.total.cents).toBe(4000);
      expect(order.lineCount).toBe(1);
    },
  );

  it("rejects unsafe arithmetic results instead of losing precision", () => {
    const large = Money.of(80_000_000_000_000);
    expect(() => large.plus(large)).toThrow();
    expect(() => large.times(2)).toThrow();
    expect(() => Money.of(1).times(0.5)).toThrow();
  });

  it("accepts zero-priced lines and exactly the order limit", () => {
    const order = new Order("1");
    order.addLine("gift", Money.of(0), 1);
    order.addLine("lamp", Money.of(500), 1);
    expect(order.total.cents).toBe(50000);
    expect(order.lineCount).toBe(2);
  });

  it("saves the accepted change after the client handles a rejected addition", () => {
    const repo = new InMemoryOrderRepository();
    const order = repo.find("42");
    order.addLine("book", Money.of(20), 2);
    expect(() => order.addLine("lamp", Money.of(480), 1)).toThrow(/\$500/);
    repo.save(order);
    expect(repo.find("42").lineCount).toBe(1);
    expect(repo.find("42").total.cents).toBe(4000);
  });

  it("cannot change after it is placed, and cannot be placed empty", () => {
    const order = new Order("1");
    expect(() => order.place()).toThrow();
    order.addLine("book", Money.of(20), 1);
    order.place();
    expect(() => order.addLine("pen", Money.of(2), 1)).toThrow();
  });

  it("the repository saves and returns the whole aggregate", () => {
    const repo = new InMemoryOrderRepository();
    const order = repo.find("7");
    order.addLine("book", Money.of(20), 1);
    repo.save(order);
    expect(repo.find("7").total.cents).toBe(2000);
  });
});

describe("aggregate scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in order.ts", () => {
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
    const lineOf = (s: { line?: number | readonly number[] }) => [s.line ?? []].flat();
    expect(lineOf(step("Before changing anything")).map(text).join("\n")).toContain("Order.LIMIT");
    expect(lineOf(step("The rule holds")).map(text).join("\n")).toContain("this.lines.push");
    expect(lineOf(step("Checkout adds a book")).map(text).join("\n")).toContain("addLine");
    expect(lineOf(step("Saving works")).map(text).join("\n")).toContain("save");
  });
});
