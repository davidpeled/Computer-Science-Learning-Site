import { describe, expect, it } from "vitest";
import { HtmlExporter, Image, Paragraph, Table, WordCounter } from "./document";
import source from "./document.ts?raw";
import { record } from "./scenario";

const lines = source.split("\n");

const doc = [new Paragraph("Hello world"), new Image("cat.png", "A cat"), new Table([["a", "b"]])];

describe("visitor document", () => {
  it("runs one operation over every kind of node", () => {
    expect(doc.map((node) => node.accept(new HtmlExporter()))).toEqual([
      "<p>Hello world</p>",
      '<img src="cat.png" alt="A cat">',
      "<table>1 rows</table>",
    ]);
  });

  it("adds a second operation without touching the nodes", () => {
    expect(doc.map((node) => node.accept(new WordCounter()))).toEqual([2, 2, 2]);
  });
});

describe("visitor scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at non-blank lines that exist in document.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect((lines[n - 1] ?? "").trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });
});
