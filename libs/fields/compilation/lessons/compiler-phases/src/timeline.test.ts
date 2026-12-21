import ts from "typescript";
import { describe, expect, it } from "vitest";
import { COMPILE_SOURCE } from "./source";
import { intermediateCode, LINES, PHASES, recordPhases, tokenStream } from "./timeline";

describe("the phases", () => {
  it("show the textbook's tokens and three-address code (figure 1.7)", () => {
    expect(tokenStream()).toBe("⟨id,1⟩ = ⟨id,2⟩ + ⟨id,3⟩ * 60");
    expect(intermediateCode()).toEqual(["t1 = inttofloat(60)", "t2 = id3 * t1", "t3 = id2 + t2", "id1 = t3"]);
  });

  it("visit every phase in order, each over its own edge", () => {
    const timeline = recordPhases();
    const working = timeline.map((step) => PHASES.find((phase) => step.frame.marks[phase] === "focus")).filter(Boolean);
    expect([...new Set(working)]).toEqual([...PHASES]);
    for (const step of timeline) {
      expect(step.caption).not.toMatch(/undefined|NaN|\[object/);
      if (step.frame.message) expect(step.frame.edges.some((edge) => edge.id === step.frame.message!.edge)).toBe(true);
      for (const id of Object.keys(step.frame.marks)) expect([...step.frame.nodes, ...step.frame.edges].some((x) => x.id === id)).toBe(true);
    }
    expect(timeline.at(-1)!.frame.marks.codegen).toBe("settled");
  });

  it("points at real lines of the code it shows", () => {
    expect(() => ts.transpile(COMPILE_SOURCE)).not.toThrow();
    for (const line of Object.values(LINES)) expect(COMPILE_SOURCE.split("\n")[line - 1]).toBeDefined();
  });
});
