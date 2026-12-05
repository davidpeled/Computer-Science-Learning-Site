import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Lesson from "./lesson";
import { Player } from "./player";
import source from "./player.ts?raw";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("state lesson code", () => {
  it("gives the same button three meanings, as the scenario says", () => {
    const player = new Player();
    const seen: string[] = [player.state.name];
    for (const button of ["press", "press", "press", "stop"] as const) {
      player[button]();
      seen.push(player.state.name);
    }
    expect(seen).toEqual(["Stopped", "Playing", "Paused", "Playing", "Stopped"]);
    expect(player.log).toEqual(["play from the start", "pause", "resume where it paused", "stop and rewind"]);
  });

  it("ignores stop when already stopped", () => {
    const player = new Player();
    player.stop();
    expect(player.state.name).toBe("Stopped");
    expect(player.log).toEqual(["already stopped"]);
  });
});

describe("state scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in player.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
    }
  });

  it("shows the state the real player is in", () => {
    const held = timeline.map((step) => step.frame.nodes.find((n) => n.id === "player")!.members![0]);
    expect(held.at(-1)).toBe("state: Stopped");
    expect(held).toContain("state: Paused");
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("state lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
