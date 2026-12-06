import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TerminalKit, WebKit, confirmDelete } from "./ui-kit";
import source from "./ui-kit.ts?raw";
import Lesson from "./lesson";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("abstract factory lesson code", () => {
  it("builds a matching web set", () => {
    expect(confirmDelete(new WebKit())).toBe("<dialog><h2>Delete file?</h2><button>Delete</button></dialog>");
  });

  it("builds a matching terminal set with the same client code", () => {
    expect(confirmDelete(new TerminalKit())).toBe("== Delete file? ==\n[ Delete ]");
  });
});

describe("abstract factory scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBe(9);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in ui-kit.ts", () => {
    for (const step of timeline) for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
  });

  it("never shows parts of both families being made in the same step", () => {
    for (const step of timeline) {
      const changed = Object.entries(step.frame.marks).filter(([, mark]) => mark === "change").map(([id]) => id);
      expect(changed.some((id) => id.startsWith("w")) && changed.some((id) => id.startsWith("t"))).toBe(false);
    }
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("abstract factory lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
