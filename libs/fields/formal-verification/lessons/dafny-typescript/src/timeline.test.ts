import { describe, expect, it } from "vitest";
import { checkTraceFrame } from "@cs/visualization";
import { CONTRACT_SOURCE, FINAL_SOURCE, TRIM_SOURCE, WEAK_SOURCE } from "./source";
import { CONTRACT_LINES, PROOF_SHAPE, recordProof, recordRoundTrip, recordVersions, SAMPLE, VERSIONS_SHAPE } from "./timeline";
import { AGENT_TESTS, brokenBill, keeps, PROMISE_IDS, VERSIONS, type Bill } from "./versions";

const BILLS: Bill[] = Array.from({ length: 60 }, (_, total) => Array.from({ length: 9 }, (_, people) => ({ total, people: people + 1 }))).flat();

/** Runs a splitBill shown on the page: the types come off, the rest is JavaScript. */
const run = (source: string) =>
  new Function("total", "people", `${source.replaceAll("export ", "").replaceAll(/: number(\[\])?/g, "")}\nreturn splitBill(total, people);`) as (total: number, people: number) => number[];

describe("the three versions", () => {
  it("show code that does what the players say", () => {
    for (const { id, code, split } of VERSIONS) {
      const shown = new Function("total", "people", `const { floor } = Math; const shares = []; let share, extra, one;\n${code.join("\n")}\nreturn shares;`) as (total: number, people: number) => number[];
      for (const bill of BILLS) expect(shown(bill.total, bill.people), id).toEqual(split(bill));
    }
  });

  it("all pass the agent's tests", () => {
    for (const version of VERSIONS) for (const bill of AGENT_TESTS) for (const promise of PROMISE_IDS) expect(keeps(version, promise, bill)).toBe(true);
  });

  it("break exactly the promise that Dafny could not prove", () => {
    for (const version of VERSIONS) {
      for (const promise of PROMISE_IDS) expect(brokenBill(version, promise) !== null, `${version.id} ${promise}`).toBe(promise === version.unproved);
    }
  });
});

describe("the code on the page", () => {
  it("is the third version, and the useless one", () => {
    const [final, weak] = [run(FINAL_SOURCE), run(WEAK_SOURCE)];
    for (const bill of BILLS) {
      expect(final(bill.total, bill.people)).toEqual(VERSIONS[2].split(bill));
      expect(weak(bill.total, bill.people)).toEqual(Array.from({ length: bill.people }, () => 0));
    }
  });

  it("keeps the invariant that the last player explains", () => {
    for (const bill of BILLS) {
      const [share, extra] = [Math.floor(bill.total / bill.people), bill.total % bill.people];
      const shares = VERSIONS[2].split(bill);
      for (let i = 0; i <= bill.people; i++) expect(shares.slice(0, i).reduce((a, b) => a + b, 0)).toBe(share * i + Math.min(i, extra));
    }
  });

  it("trims a non-breaking space", () => {
    const [name, claim] = TRIM_SOURCE.split("\n");
    expect(new Function(`${name}\nreturn ${claim}`)()).toBe(true);
  });
});

describe("the players", () => {
  it("fit their renderers and point at real lines", () => {
    for (const [shape, steps, source] of [
      [VERSIONS_SHAPE, recordVersions(), CONTRACT_SOURCE],
      [PROOF_SHAPE, recordProof(), FINAL_SOURCE],
    ] as const) {
      for (const step of steps) {
        checkTraceFrame(shape, step.frame);
        expect(step.caption).not.toMatch(/undefined|NaN|null/);
        for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(source.split("\n").length);
      }
    }
    expect(new Set(Object.values(CONTRACT_LINES)).size).toBe(3);
    expect(SAMPLE.total % SAMPLE.people).toBeGreaterThan(0);
  });

  it("mark only parts of the diagram that are there", () => {
    for (const { frame } of recordRoundTrip()) {
      const ids = new Set([...frame.nodes, ...frame.edges].map(({ id }) => id));
      for (const id of [...Object.keys(frame.marks), ...(frame.hidden ?? [])]) expect(ids.has(id), id).toBe(true);
      const edge = frame.edges.find(({ id }) => id === frame.message?.edge)!;
      for (const id of [edge.from, edge.to]) expect(frame.hidden).not.toContain(id);
    }
  });
});
