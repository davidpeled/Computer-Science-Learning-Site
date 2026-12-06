import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CsvImporter, JsonImporter } from "./importer";
import source from "./importer.ts?raw";
import Lesson from "./lesson";
import { UPLOAD, profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("template method lesson code", () => {
  it("imports the walkthrough's CSV as the captions say", () => {
    const importer = new CsvImporter();
    expect(importer.run(UPLOAD)).toEqual({ imported: 2, rejected: ["bo-at-example.com"] });
    expect(importer.saved.map((row) => row.name)).toEqual(["Ana", "Cy"]);
  });

  it("runs the same steps for JSON, so JSON is validated too", () => {
    const importer = new JsonImporter();
    const result = importer.run(JSON.stringify([{ name: "Di", email: "di@example.com" }, { name: "Ed", email: "nope" }]));
    expect(result).toEqual({ imported: 1, rejected: ["nope"] });
  });
});

describe("template method scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBe(10);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in importer.ts", () => {
    for (const step of timeline) for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("template method lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
