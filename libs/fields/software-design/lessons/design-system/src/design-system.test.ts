import { describe, expect, it } from "vitest";
import { buttonStyle, tokens } from "./tokens";
import source from "./tokens.ts?raw";
import { record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";
const at = (step: { line?: number | readonly number[] } | undefined) => [step?.line ?? []].flat().map(text).join("\n");

describe("design system code", () => {
  it("builds a button from tokens only", () => {
    const style = buttonStyle("primary");
    expect(style.background).toBe(tokens.color.primary);
    expect(style.padding).toBe("8px 16px");
    expect(buttonStyle("danger").background).toBe(tokens.color.danger);
  });
});

describe("design system scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in tokens.ts", () => {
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
    expect(at(step("First, write"))).toContain("primary");
    expect(at(step("Second, build"))).toContain("function buttonStyle");
    expect(at(step("Third, screens"))).toContain("ButtonVariant");
    expect(at(step("A variant picks"))).toContain("tokens.color[variant]");
  });
});
