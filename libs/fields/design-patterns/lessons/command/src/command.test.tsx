import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DeleteText, History, InsertText, TextDocument } from "./editor";
import source from "./editor.ts?raw";
import Lesson from "./lesson";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("command lesson code", () => {
  it("runs and undoes in reverse order, as the scenario says", () => {
    const doc = new TextDocument();
    const history = new History();
    history.run(new InsertText(doc, 0, "Hello world"));
    expect(doc.text).toBe("Hello world");
    history.run(new DeleteText(doc, 5, 6));
    expect(doc.text).toBe("Hello");
    expect(history.size).toBe(2);
    history.undo();
    expect(doc.text).toBe("Hello world");
    history.undo();
    expect(doc.text).toBe("");
    history.undo(); // nothing left: no error
    expect(history.size).toBe(0);
  });
});

describe("command scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBeGreaterThanOrEqual(6);
    expect(timeline.length).toBeLessThanOrEqual(12);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in editor.ts", () => {
    for (const step of timeline) {
      for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
    }
  });

  it("shows the document text the real code produces at each point", () => {
    const docs = timeline.map((step) => step.frame.nodes.find((n) => n.id === "doc")!.members![0]);
    expect(docs).toContain('"Hello world"');
    expect(docs).toContain('"Hello"');
    expect(docs.at(-1)).toBe('""');
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(4);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("command lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
