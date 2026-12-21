import ts from "typescript";
import { describe, expect, it } from "vitest";
import { basicBlocks, checkTraceFrame, jumpTarget } from "@cs/compilation-shared";
import { PARTITION_SOURCE } from "./source";
import { CODE, EDGES, NODES, recordFlowGraph, recordLeaders, SHAPE } from "./timeline";

describe("the code shown on the page", () => {
  it("cuts the program into the same blocks as the field's partition", () => {
    const partition = new Function("jumpTarget", `${ts.transpile(PARTITION_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn partition;`)(jumpTarget) as (code: readonly string[]) => { from: number; to: number }[];
    expect(partition(CODE)).toEqual(basicBlocks(CODE).map(({ from, to }) => ({ from, to })));
  });
});

describe("the players", () => {
  it("fit the trace on every step and end on six blocks", () => {
    const timeline = recordLeaders();
    for (const step of timeline) {
      checkTraceFrame(SHAPE, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(timeline.at(-1)!.frame.table!.values.map((row) => row[2])).toEqual(["B1", "B1", "B2", "B3", "B3", "B3", "B4", "B5", "B5", "B6"]);
  });

  it("draw every edge of the flow graph, and name only real nodes and edges", () => {
    const ids = new Set([...NODES, ...EDGES].map((x) => x.id));
    const timeline = recordFlowGraph();
    for (const step of timeline) {
      for (const id of [...Object.keys(step.frame.marks), ...(step.frame.hidden ?? [])]) expect(ids.has(id), id).toBe(true);
      expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
    }
    expect(timeline.at(-1)!.frame.hidden).toEqual([]);
    expect(NODES.every((n) => (n.members?.length ?? 0) <= 3)).toBe(true);
  });
});
