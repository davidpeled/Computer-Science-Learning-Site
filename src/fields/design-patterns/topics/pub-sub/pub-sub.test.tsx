import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Lesson from "./lesson";
import { profile, record } from "./scenario";
import { EventBus } from "./pub-sub";
import source from "./pub-sub.ts?raw";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("pub-sub lesson code", () => {
  it("delivers a message to every subscriber of the topic", () => {
    const bus = new EventBus();
    const seen: string[] = [];
    bus.subscribe<string>("order.placed", (m) => seen.push(`a:${m}`));
    bus.subscribe<string>("order.placed", (m) => seen.push(`b:${m}`));
    bus.publish("order.placed", "x");
    expect(seen).toEqual(["a:x", "b:x"]);
  });

  it("other topics are not delivered", () => {
    const bus = new EventBus();
    const seen: string[] = [];
    bus.subscribe("order.cancelled", (m) => seen.push(String(m)));
    bus.publish("order.placed", "x");
    expect(seen).toEqual([]);
  });

  it("publishing to a topic with no subscribers is harmless", () => {
    expect(() => new EventBus().publish("nobody", 1)).not.toThrow();
  });

  it("unsubscribing stops delivery", () => {
    const bus = new EventBus();
    const seen: number[] = [];
    const stop = bus.subscribe<number>("t", (m) => seen.push(m));
    bus.publish("t", 1);
    stop();
    bus.publish("t", 2);
    expect(seen).toEqual([1]);
  });

  it("a topic with no handlers left is forgotten, and a later subscriber still works", () => {
    const bus = new EventBus();
    const seen: number[] = [];
    const stop = bus.subscribe<number>("t", (m) => seen.push(m));
    stop();
    bus.subscribe<number>("t", (m) => seen.push(m));
    stop(); // calling an old unsubscribe again must not drop the new subscriber
    bus.publish("t", 1);
    expect(seen).toEqual([1]);
  });

  it("the story matches what the real bus does", () => {
    const bus = new EventBus();
    const got: string[] = [];
    bus.subscribe("order.placed", () => got.push("email"));
    bus.subscribe("order.placed", () => got.push("analytics"));
    bus.subscribe("order.cancelled", () => got.push("warehouse"));
    bus.publish("order.placed", {});
    expect(got).toEqual(["email", "analytics"]);
  });
});

describe("pub-sub scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in pub-sub.ts", () => {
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
    for (const code of ["subscribe<T>", "set.add(", "publish<T>", "this.handlers.get(topic)?.forEach", "class EventBus"]) {
      expect(highlighted.some((h) => h.includes(code)), `no step highlights ${code}`).toBe(true);
    }
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("pub-sub lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
