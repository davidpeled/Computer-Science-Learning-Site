import { describe, expect, it } from "vitest";
import { Money } from "./money";
import source from "./money.ts?raw";
import { record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";
const at = (step: { line?: number | readonly number[] } | undefined) => [step?.line ?? []].flat().map(text).join("\n");

describe("value object code", () => {
  it("is equal when amount and currency are equal", () => {
    expect(Money.of(20, "USD").equals(Money.of(20, "USD"))).toBe(true);
    expect(Money.of(20, "USD").equals(Money.of(20, "EUR"))).toBe(false);
    expect(Money.of(20, "USD").equals(Money.of(21, "USD"))).toBe(false);
  });

  it("plus returns a new Money and leaves both originals alone", () => {
    const a = Money.of(20, "USD");
    const b = Money.of(5, "USD");
    const sum = a.plus(b);
    expect(sum.cents).toBe(2500);
    expect(a.cents).toBe(2000);
    expect(b.cents).toBe(500);
  });

  it("refuses to mix currencies", () => {
    expect(() => Money.of(20, "USD").plus(Money.of(5, "EUR"))).toThrow(/currencies/);
  });
});

describe("value object scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in money.ts", () => {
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
    expect(at(step("Are they equal"))).toContain("this.cents === other.cents");
    expect(at(step("Adding $5"))).toContain("new Money");
    expect(at(step("Adding euros"))).toContain("currency");
  });
});
