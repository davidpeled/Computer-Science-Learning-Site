import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CachingCatalog, RemoteCatalog } from "./catalog";
import source from "./catalog.ts?raw";
import Lesson from "./lesson";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("proxy lesson code", () => {
  it("calls the real catalog once per product, then answers from the cache", async () => {
    const real = new RemoteCatalog();
    const catalog = new CachingCatalog(real);
    expect(await catalog.price("mug-01")).toBe(1200);
    expect(await catalog.price("mug-01")).toBe(1200);
    expect(real.calls).toBe(1);
    expect(await catalog.price("tee-02")).toBe(2500);
    expect(real.calls).toBe(2);
  });

  it("does not cache failures", async () => {
    const real = new RemoteCatalog();
    const catalog = new CachingCatalog(real);
    await expect(catalog.price("nope")).rejects.toThrow("Unknown product");
    await expect(catalog.price("nope")).rejects.toThrow("Unknown product");
    expect(real.calls).toBe(2);
  });
});

describe("proxy scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBe(9);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in catalog.ts", () => {
    for (const step of timeline) for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
  });

  it("reaches the real catalog exactly once", () => {
    expect(timeline.filter((s) => s.frame.message?.edge === "proxy-real" && !s.frame.message.reverse)).toHaveLength(1);
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("proxy lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
