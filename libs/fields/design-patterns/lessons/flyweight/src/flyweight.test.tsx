import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Marker, StyleFactory } from "./markers";
import source from "./markers.ts?raw";
import Lesson from "./lesson";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("flyweight lesson code", () => {
  it("creates one style per kind, however many markers use it", () => {
    const styles = new StyleFactory();
    const kinds = Array.from({ length: 10_000 }, (_, i) => (i % 3 === 0 ? "park" : "cafe"));
    const markers = kinds.map((kind, i) => new Marker(i, i, styles.get(kind)));
    expect(styles.size).toBe(2);
    expect(markers[1]!.style).toBe(markers[2]!.style);
    expect(markers[0]!.style).not.toBe(markers[1]!.style);
  });

  it("draws with the marker's own position and the shared icon", () => {
    const styles = new StyleFactory();
    expect(new Marker(80, 15, styles.get("cafe")).draw()).toBe("icons/cafe.png at 80,15");
  });
});

describe("flyweight scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBe(8);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in markers.ts", () => {
    for (const step of timeline) for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
  });

  it("creates each style only once", () => {
    const created = timeline.flatMap((s) => Object.entries(s.frame.marks).filter(([id, mark]) => id.startsWith("factory-") && mark === "change").map(([id]) => id));
    expect(created).toEqual(["factory-cafe", "factory-park"]);
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("flyweight lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
