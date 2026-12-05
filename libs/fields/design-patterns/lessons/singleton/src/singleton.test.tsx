import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it } from "vitest";
import { Config } from "./config";
import source from "./config.ts?raw";
import Lesson from "./lesson";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("singleton lesson code", () => {
  beforeEach(() => Config.resetForTests());

  it("builds one instance on first use and hands out that same one", () => {
    expect(Config.built).toBe(0);
    const a = Config.get();
    const b = Config.get();
    expect(a).toBe(b);
    expect(Config.built).toBe(1);
  });

  it("shares changes between everyone who holds it, as the scenario says", () => {
    const checkout = Config.get();
    expect(checkout.read("currency")).toBe("EUR");
    Config.get().set("currency", "USD");
    expect(checkout.read("currency")).toBe("USD");
  });

  it("starts clean again after a reset (the test-only escape hatch)", () => {
    Config.get().set("currency", "USD");
    Config.resetForTests();
    expect(Config.get().read("currency")).toBe("EUR");
  });
});

describe("singleton scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in config.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
    }
  });

  it("creates the instance exactly once", () => {
    expect(timeline.filter((step) => step.frame.message?.label === "new Config()")).toHaveLength(1);
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("singleton lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
