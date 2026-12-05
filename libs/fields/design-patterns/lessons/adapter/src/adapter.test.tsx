import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Lesson from "./lesson";
import { profile, record } from "./scenario";
import { forecastLine, OldWeatherAdapter, OldWeatherApi, type WeatherSource } from "./weather";
import source from "./weather.ts?raw";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("adapter lesson code", () => {
  it("turns a city name into a code and Fahrenheit into Celsius", () => {
    const adapter = new OldWeatherAdapter(new OldWeatherApi());
    expect(adapter.temperatureC("Paris")).toBe(20);
    expect(adapter.temperatureC("Oslo")).toBe(5);
    expect(forecastLine(adapter, "Cairo")).toBe("Cairo: 35°C");
  });

  it("lets the app use any WeatherSource", () => {
    const fake: WeatherSource = { temperatureC: () => 12 };
    expect(forecastLine(fake, "Paris")).toBe("Paris: 12°C");
  });

  it("fails loudly for a city it cannot translate", () => {
    expect(() => new OldWeatherAdapter(new OldWeatherApi()).temperatureC("Lima")).toThrow("No city code for Lima");
  });
});

describe("adapter scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in weather.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
    }
  });

  it("shows the numbers the real code computes", () => {
    const captions = timeline.map((step) => step.caption).join(" ");
    expect(captions).toContain(forecastLine(new OldWeatherAdapter(new OldWeatherApi()), "Paris"));
    expect(captions).toContain("68");
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(4);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("adapter lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
