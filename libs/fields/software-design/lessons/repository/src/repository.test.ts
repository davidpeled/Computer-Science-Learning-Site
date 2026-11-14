import { describe, expect, it } from "vitest";
import { InMemoryOrderRepository, Order, addBook } from "./order-repository";
import source from "./order-repository.ts?raw";
import { record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";
const at = (step: { line?: number | readonly number[] } | undefined) => [step?.line ?? []].flat().map(text).join("\n");

describe("repository code", () => {
  it("finds nothing for an unknown id and the same order after a save", async () => {
    const repo = new InMemoryOrderRepository();
    expect(await repo.find("1")).toBeUndefined();
    const order = new Order("1");
    await repo.save(order);
    expect(await repo.find("1")).toBe(order);
  });

  it("a use case loads, changes and saves through the interface", async () => {
    const repo = new InMemoryOrderRepository();
    await addBook(repo, "42");
    await addBook(repo, "42");
    expect((await repo.find("42"))?.lineCount).toBe(2);
  });
});

describe("repository scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in order-repository.ts", () => {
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
    expect(at(step("It asks the OrderRepository"))).toContain("orders.find");
    expect(at(step("The use case changes"))).toContain("addLine");
    expect(at(step("Then it puts"))).toContain("orders.save");
  });
});
