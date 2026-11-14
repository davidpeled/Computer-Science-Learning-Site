import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Lesson from "./lesson";
import { profile, record } from "./scenario";
import { PriceAlert, PriceChart, PriceTicker } from "./observer";
import source from "./observer.ts?raw";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("observer lesson code", () => {
  it("every subscribed observer hears a change", () => {
    const ticker = new PriceTicker();
    const chart = new PriceChart();
    const alert = new PriceAlert();
    ticker.subscribe(chart);
    ticker.subscribe(alert);
    ticker.setPrice(130);
    expect(chart.points).toEqual([130]);
    expect(alert.message).toBe("Price is above 120");
  });

  it("an unsubscribed observer is no longer called", () => {
    const ticker = new PriceTicker();
    const chart = new PriceChart();
    const stop = ticker.subscribe(chart);
    stop();
    ticker.setPrice(130);
    expect(chart.points).toEqual([]);
  });

  it("an unchanged price notifies nobody", () => {
    const ticker = new PriceTicker();
    const chart = new PriceChart();
    ticker.subscribe(chart);
    ticker.setPrice(100);
    expect(chart.points).toEqual([]);
  });

  it("the story matches what the real code does", () => {
    const ticker = new PriceTicker();
    const chart = new PriceChart();
    const alert = new PriceAlert();
    const stopChart = ticker.subscribe(chart);
    ticker.subscribe(alert);
    ticker.setPrice(130);
    expect(chart.points).toEqual([130]);
    expect(alert.message).toBe("Price is above 120");
    stopChart();
    ticker.setPrice(90);
    expect(chart.points).toEqual([130]);
    expect(alert.message).toBeUndefined();
  });
});

describe("observer scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in observer.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("highlights the code that each key moment is about", () => {
    const highlighted = timeline.map((s) => [s.line ?? []].flat().map(text).join("\n"));
    for (const code of ["this.observers.add", "this.observers.delete", "observer.update(value)", "this.notify(price)", "this.points.push", "price > 120"]) {
      expect(highlighted.some((h) => h.includes(code)), `no step highlights ${code}`).toBe(true);
    }
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("observer lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
