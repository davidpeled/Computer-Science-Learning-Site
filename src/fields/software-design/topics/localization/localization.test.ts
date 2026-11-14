import { describe, expect, it } from "vitest";
import { createTranslator } from "./translate";
import source from "./translate.ts?raw";
import { record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";
const at = (step: { line?: number | readonly number[] } | undefined) => [step?.line ?? []].flat().map(text).join("\n");

// Date names for "ja" need Node built with full ICU data (the default in current Node).
const hasJapaneseData = Intl.DateTimeFormat.supportedLocalesOf("ja").length > 0;

describe("localization code", () => {
  it("answers the same key from the active language", () => {
    expect(createTranslator("en").t("greeting", { name: "Dana" })).toBe("Hello, Dana");
    expect(createTranslator("ja").t("greeting", { name: "Dana" })).toBe("Danaさん、こんにちは");
    expect(createTranslator("en").t("missing.key")).toBe("missing.key");
  });

  it("leaves a placeholder visible when its value is missing", () => {
    expect(createTranslator("en").t("greeting")).toBe("Hello, {name}");
  });

  it("picks the plural form of the language", () => {
    const en = createTranslator("en");
    expect(en.plural("items", 1)).toBe("1 item");
    expect(en.plural("items", 2)).toBe("2 items");
    const ja = createTranslator("ja");
    expect(ja.plural("items", 1)).toBe("カートに1点");
    expect(ja.plural("items", 3)).toBe("カートに3点");
  });

  it.skipIf(!hasJapaneseData)("formats dates for the language", () => {
    const day = new Date(2026, 10, 14);
    expect(createTranslator("en").date(day)).toBe("November 14, 2026");
    expect(createTranslator("ja").date(day)).toBe("2026年11月14日");
  });
});

describe("localization scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in translate.ts", () => {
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
    expect(at(step("Instead the badge"))).toContain("t: (key");
    expect(at(step("The translator looks"))).toContain("en:");
    expect(at(step("The user switches"))).toContain("ja:");
    expect(at(step("Plurals"))).toContain("rules.select(count)");
    expect(at(step("Dates follow"))).toContain("Intl.DateTimeFormat");
  });
});
