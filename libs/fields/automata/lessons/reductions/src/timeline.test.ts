import { describe, expect, it } from "vitest";
import type { DiagramFrame, Timeline } from "@cs/visualization";
import { SOURCE } from "./source";
import { CHAIN, recordChain, recordHaltingToAcceptance } from "./timeline";

const lines = SOURCE.split("\n");

/** Every mark, hidden id and message names a node or edge of the frame, and every caption and line is real. */
function checkDiagram(timeline: Timeline<DiagramFrame>) {
  for (const step of timeline) {
    const ids = new Set([...step.frame.nodes.map((n) => n.id), ...step.frame.edges.map((e) => e.id)]);
    for (const id of [...Object.keys(step.frame.marks), ...(step.frame.hidden ?? [])]) expect(ids.has(id), id).toBe(true);
    if (step.frame.message) {
      expect(ids.has(step.frame.message.edge)).toBe(true);
      expect(step.frame.hidden ?? []).not.toContain(step.frame.message.edge);
    }
    expect(step.caption.trim().length).toBeGreaterThan(10);
    for (const n of [step.line ?? []].flat()) expect(lines[n - 1]!.trim().length, `line ${n}`).toBeGreaterThan(0);
  }
}

describe("halting reduces to acceptance", () => {
  const timeline = recordHaltingToAcceptance();

  it("follows both cases and ends on the conclusion", () => {
    checkDiagram(timeline);
    const answers = timeline.filter((s) => s.frame.message?.reverse).map((s) => s.frame.message!.label);
    expect(answers).toEqual(["true", "false"]);
    expect(timeline.at(-1)!.caption).toContain("HALT ≤ A_TM");
  });

  it("the reduction never runs M while building M′", () => {
    const build = SOURCE.slice(SOURCE.indexOf("// f: build"), SOURCE.indexOf("return accepts"));
    // M is only called inside M′'s body, which runs later, when accepts (or nobody) runs M′.
    expect(build).toMatch(/const Mprime: Program = \(x\) => \{\n\s+M\(x\);/);
  });
});

describe("the chain of reductions", () => {
  const timeline = recordChain();

  it("only reduces from a problem already shown undecidable", () => {
    const known = new Set(["halt"]);
    for (const step of CHAIN) {
      expect(known.has(step.from), `${step.from} → ${step.to}`).toBe(true);
      known.add(step.to);
    }
    checkDiagram(timeline);
    expect(timeline).toHaveLength(CHAIN.length + 2);
  });
});
