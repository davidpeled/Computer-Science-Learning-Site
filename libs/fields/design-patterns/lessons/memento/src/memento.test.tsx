import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { History, PhotoEditor } from "./photo-editor";
import source from "./photo-editor.ts?raw";
import Lesson from "./lesson";
import { profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("memento lesson code", () => {
  it("undoes the walkthrough's edits in order", () => {
    const editor = new PhotoEditor();
    const history = new History();
    history.push(editor.save("before brighten"));
    editor.apply({ brightness: 30 });
    history.push(editor.save("before sepia"));
    editor.apply({ filter: "sepia" });
    expect(editor.current).toEqual({ brightness: 30, filter: "sepia" });

    editor.restore(history.pop()!);
    expect(editor.current).toEqual({ brightness: 30, filter: "none" });
    expect(history.size).toBe(1);
    editor.restore(history.pop()!);
    expect(editor.current).toEqual({ brightness: 0, filter: "none" });
    expect(history.pop()).toBeUndefined();
  });

  it("keeps snapshots sealed: they cannot change, and later edits do not reach them", () => {
    const editor = new PhotoEditor();
    const snapshot = editor.save("start");
    editor.apply({ brightness: 99 });
    expect(snapshot.state).toEqual({ brightness: 0, filter: "none" });
    expect(Object.isFrozen(snapshot.state)).toBe(true);
    editor.restore(snapshot);
    editor.apply({ brightness: 5 });
    expect(snapshot.state.brightness).toBe(0);
  });
});

describe("memento scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBe(9);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in photo-editor.ts", () => {
    for (const step of timeline) for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("memento lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
