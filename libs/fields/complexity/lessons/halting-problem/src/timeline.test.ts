import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { CANDIDATES, PARADOX_SOURCE, paradoxFor, run } from "./halting";
import { MAP, recordMap, recordParadox } from "./timeline";

const lines = SOURCE.split("\n");
const paradox = recordParadox();
const map = recordMap();

describe("the halting argument", () => {
  it.each(Object.entries(CANDIDATES))("the paradox built around '%s' makes it wrong", (_, halts) => {
    const said = halts(PARADOX_SOURCE, PARADOX_SOURCE);
    const did = run(paradoxFor(halts), PARADOX_SOURCE, 10_000);
    // "still running" after 10,000 steps: this paradox loops with no exit, so it never stops.
    expect(did).toBe(said ? "still running" : "stopped");
  });

  it("the displayed paradox does the opposite of what halts says", () => {
    expect(SOURCE).toContain("if (halts(program, program)) {\n    while (true) {}");
    expect(SOURCE).toContain("paradox(src);");
  });
});

describe("halting scenarios", () => {
  it("are a readable length with plain captions", () => {
    for (const timeline of [paradox, map]) {
      expect(timeline.length).toBeGreaterThanOrEqual(4);
      expect(timeline.length).toBeLessThanOrEqual(12);
      for (const step of timeline) expect(step.caption.trim().length).toBeGreaterThan(10);
    }
  });

  it("only point at real, non-blank lines of the source", () => {
    for (const step of [...paradox, ...map]) {
      for (const n of [step.line ?? []].flat()) {
        expect(n).toBeGreaterThanOrEqual(1);
        expect(n).toBeLessThanOrEqual(lines.length);
        expect(lines[n - 1]!.trim().length, `line ${n} is blank`).toBeGreaterThan(0);
      }
    }
  });

  it("the diagram only marks nodes and edges that exist, and sends messages along visible edges", () => {
    const first = paradox[0]!.frame;
    const ids = new Set([...first.nodes.map((n) => n.id), ...first.edges.map((e) => e.id)]);
    for (const step of paradox) {
      for (const id of Object.keys(step.frame.marks)) expect(ids.has(id), id).toBe(true);
      const message = step.frame.message;
      if (message) {
        const edge = first.edges.find((e) => e.id === message.edge)!;
        expect(step.frame.hidden ?? []).not.toContain(edge.from);
        expect(step.frame.hidden ?? []).not.toContain(edge.to);
      }
    }
  });

  it("places only undecidable problems outside the decidable classes", () => {
    const outside = MAP.problems.filter((p) => p.region === "undecidable").map((p) => p.id);
    expect(outside.sort()).toEqual(["halting", "progEq", "tiling"]);
  });
});
