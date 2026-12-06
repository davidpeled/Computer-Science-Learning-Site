import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FileEntry, FolderEntry } from "./disk";
import source from "./disk.ts?raw";
import Lesson from "./lesson";
import { TREE, profile, record } from "./scenario";

const lines = source.split("\n");
const text = (n: number) => lines[n - 1] ?? "";

describe("composite lesson code", () => {
  it("adds up a tree of any depth through one call", () => {
    const src = new FolderEntry("src/").add(new FileEntry("app.ts", TREE.app), new FileEntry("util.ts", TREE.util));
    const project = new FolderEntry("project/").add(new FileEntry("README.md", TREE.readme), src);
    expect(src.size()).toBe(15);
    expect(project.size()).toBe(19);
    expect(new FolderEntry("deep/").add(new FolderEntry("a/").add(new FolderEntry("b/").add(project))).size()).toBe(19);
    expect(new FolderEntry("empty/").size()).toBe(0);
  });
});

describe("composite scenario", () => {
  const timeline = record();

  it("is a readable length with plain captions", () => {
    expect(timeline.length).toBe(10);
    for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
  });

  it("only points at lines that exist in disk.ts", () => {
    for (const step of timeline) for (const n of [step.line ?? []].flat()) expect(text(n).trim().length, `line ${n} is blank`).toBeGreaterThan(0);
  });

  it("returns the totals the real code computes", () => {
    const answers = timeline.filter((s) => s.frame.message?.reverse).map((s) => s.frame.message!.label);
    expect(answers).toEqual(["4", "15", "19"]);
  });

  it("describes the pattern with every participant", () => {
    expect(profile.participants.length).toBeGreaterThanOrEqual(3);
    expect(profile.useWhen.length).toBeGreaterThan(0);
    expect(profile.avoidWhen.length).toBeGreaterThan(0);
  });
});

describe("composite lesson page", () => {
  it("renders its sections", () => {
    const html = renderToString(<Lesson />);
    expect(html).toContain("The idea");
    expect(html).toContain("Watch it work");
  });
});
