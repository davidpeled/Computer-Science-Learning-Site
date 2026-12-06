import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Enemy, Spawner } from "./enemies";
import source from "./enemies.ts?raw";
import Lesson from "./lesson";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("prototype lesson code", () => {
  it("spawns independent copies of a registered prototype", () => {
    const captain = new Enemy("orc captain", 80, { x: 0, y: 0 }, ["axe", "key"]);
    const spawner = new Spawner();
    spawner.register("captain", captain);
    const a = spawner.spawn("captain", 10, 4);
    const b = spawner.spawn("captain", 30, 7);
    expect(a).not.toBe(captain);
    expect([a.health, a.position, b.position]).toEqual([80, { x: 10, y: 4 }, { x: 30, y: 7 }]);
    a.loot.pop();
    expect(a.loot).toEqual(["axe"]);
    expect(b.loot).toEqual(["axe", "key"]);
    expect(captain.loot).toEqual(["axe", "key"]);
    expect(captain.position).toEqual({ x: 0, y: 0 });
  });

  it("refuses an unknown name", () => {
    expect(() => new Spawner().spawn("dragon", 0, 0)).toThrow("No prototype named dragon");
  });
});

describe("prototype scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBe(9);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in enemies.ts", () => {
    for (const step of timeline) for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("prototype lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
