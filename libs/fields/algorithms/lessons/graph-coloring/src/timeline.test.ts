import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { colorGraph, colorInOrder, graphOf } from "./coloring";
import { GRAPH, LINES, SHAPE, record } from "./timeline";

const timeline = record();
const proper = (graph: ReturnType<typeof graphOf>, color: Map<string, string>) =>
  graph.nodes.every((node) => color.has(node) && graph.neighbors(node).every((n) => color.get(n) !== color.get(node)));

describe("graph coloring code", () => {
  it("gives every node a color no neighbor has", () => {
    expect(proper(GRAPH, colorGraph(GRAPH))).toBe(true);
    const wheel = graphOf(["h", "a", "b", "c", "d", "e"], [["h", "a"], ["h", "b"], ["h", "c"], ["h", "d"], ["h", "e"], ["a", "b"], ["b", "c"], ["c", "d"], ["d", "e"], ["e", "a"]]);
    const color = colorGraph(wheel);
    expect(proper(wheel, color)).toBe(true);
    expect(new Set(color.values()).size).toBe(4);
  });

  it("schedules the lesson's exams on three days, the fewest possible", () => {
    expect(Object.fromEntries(colorGraph(GRAPH))).toEqual({ che: "Mon", mat: "Tue", phy: "Wed", his: "Tue", art: "Wed", eng: "Mon", bio: "Mon" });
  });

  it("uses more colors than needed in a bad order, as the lesson says", () => {
    const path = graphOf(["a", "b", "c", "d"], [["a", "b"], ["b", "c"], ["c", "d"]]);
    expect(new Set(colorInOrder(path, ["a", "d", "b", "c"]).values()).size).toBe(3);
    expect(new Set(colorGraph(path).values()).size).toBe(2);
  });

  it("the displayed source is the tested one", () => {
    for (const text of ["const order = [...graph.nodes].sort((a, b) => graph.degree(b) - graph.degree(a));", "const taken = new Set(graph.neighbors(node).map((n) => color.get(n)));", "for (const node of order)"]) {
      expect(SOURCE).toContain(text);
    }
  });
});

describe("graph coloring scenario", () => {
  it("has one step to start, one per node and one to finish, within the kit's limits", () => {
    expect(timeline.length).toBe(SHAPE.nodes.length + 2);
    expect(SHAPE.nodes.length).toBeLessThanOrEqual(8);
    expect(SHAPE.edges.length).toBeLessThanOrEqual(14);
    for (const node of SHAPE.nodes) expect(node.label.length).toBeLessThanOrEqual(3);
    for (const step of timeline) for (const badge of Object.values(step.frame.badges)) expect(badge.length).toBeLessThanOrEqual(8);
  });

  it("ends with every exam settled under its day", () => {
    const last = timeline.at(-1)!.frame;
    expect(Object.values(last.marks).every((mark) => mark === "settled")).toBe(true);
    expect(last.badges).toEqual(Object.fromEntries(colorGraph(GRAPH)));
    expect(last.visited).toEqual(["che", "mat", "phy", "his", "art", "eng", "bio"]);
  });

  it("marks as blockers only neighbors that already have a day", () => {
    for (const step of timeline.slice(1, -1)) {
      const current = Object.entries(step.frame.marks).find(([, mark]) => mark === "change")![0];
      for (const [id, mark] of Object.entries(step.frame.marks)) {
        if (mark === "accent") {
          expect(GRAPH.neighbors(current)).toContain(id);
          expect(step.frame.badges[id]).toBeDefined();
          expect(step.frame.badges[id]).not.toBe(step.frame.badges[current]);
        }
      }
    }
  });

  it("points every step at a real line of the code shown beside it", () => {
    const lines = SOURCE.split("\n");
    for (const line of Object.values(LINES).flat()) expect(lines[line - 1]!.trim().length).toBeGreaterThan(0);
    for (const step of timeline) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(lines.length);
  });
});
