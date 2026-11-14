import { describe, expect, it } from "vitest";
import { Customer } from "./customer";
import source from "./customer.ts?raw";
import { record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";
const at = (step: { line?: number | readonly number[] } | undefined) => [step?.line ?? []].flat().map(text).join("\n");

describe("entity code", () => {
  it("is the same customer when the id matches, whatever else differs", () => {
    const a = new Customer("7", "dana@old.com");
    const b = new Customer("7", "dana@new.com");
    expect(a.equals(b)).toBe(true);
    expect(a.equals(new Customer("8", "dana@old.com"))).toBe(false);
  });

  it("changes its email only to something that looks like one", () => {
    const c = new Customer("7", "dana@old.com");
    c.changeEmail("dana@new.com");
    expect(c.currentEmail).toBe("dana@new.com");
    expect(() => c.changeEmail("nope")).toThrow();
    expect(c.currentEmail).toBe("dana@new.com");
  });
});

describe("entity scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in customer.ts", () => {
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
    expect(at(step("Dana changes"))).toContain("changeEmail");
    expect(at(step("Are they the same"))).toContain("this.id === other.id");
  });
});
