import { describe, expect, it } from "vitest";
import { InMemoryOrderRepository, buildForTest } from "./order-service";
import source from "./order-service.ts?raw";
import { record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";
const at = (step: { line?: number | readonly number[] } | undefined) => [step?.line ?? []].flat().map(text).join("\n");

describe("dependency injection code", () => {
  it("a service built with a fake saves through it", async () => {
    const fake = new InMemoryOrderRepository();
    await buildForTest(fake).place("42");
    expect(fake.saved).toEqual(["42"]);
  });
});

describe("dependency injection scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in order-service.ts", () => {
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
    expect(at(step("It never writes"))).toContain("constructor");
    expect(at(step("In a test"))).toContain("buildForTest");
    expect(at(step("In production"))).toContain("new SqlOrderRepository");
    expect(at(step("It builds"))).toContain("new OrderService");
    expect(at(step("place(42) calls"))).toContain("orders.save");
    expect(at(step("The SQL adapter runs"))).toContain("db.run");
    expect(at(step("The fake records"))).toContain("saved.push");
  });
});
