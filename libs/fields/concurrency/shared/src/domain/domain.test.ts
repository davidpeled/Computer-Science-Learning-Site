import { describe, expect, it } from "vitest";
import { mostAtOnce, runJobs, totalTicks } from "./jobs";
import { runTurns, type TurnStep } from "./turns";

const JOBS = [
  { id: "a", ticks: 3 },
  { id: "b", ticks: 1 },
  { id: "c", ticks: 2 },
];

describe("runJobs", () => {
  it("runs one after another with a limit of 1, and all together with none", () => {
    expect(runJobs(JOBS, 1).map((run) => [run.start, run.end])).toEqual([[0, 3], [3, 4], [4, 6]]);
    expect(totalTicks(runJobs(JOBS))).toBe(3);
  });

  it("gives a free place to the next in line, and never goes over the limit", () => {
    const runs = runJobs(JOBS, 2);
    expect(runs.map((run) => run.start)).toEqual([0, 0, 1]);
    expect(mostAtOnce(runs)).toBe(2);
  });

  it("counts places per key", () => {
    const runs = runJobs([{ id: "a", ticks: 2, key: "x" }, { id: "b", ticks: 2, key: "y" }, { id: "c", ticks: 2, key: "x" }], 1);
    expect(runs.map((run) => run.start)).toEqual([0, 0, 2]);
  });

  it("refuses a limit that would wait forever", () => {
    expect(() => runJobs(JOBS, 0)).toThrow();
  });
});

describe("runTurns", () => {
  const steps: TurnStep<{ count: number }, { seen: number }>[] = [
    { name: "read", run: (shared, mine) => void (mine.seen = shared.count) },
    { name: "write", run: (shared, mine) => void (shared.count = mine.seen + 1) },
  ];
  const run = (order: string) => runTurns(steps, [...order], { count: 0 }, () => ({ seen: 0 })).at(-1)!.shared.count;

  it("gives a result that depends on the order", () => {
    expect(run("AABB")).toBe(2);
    expect(run("ABAB")).toBe(1);
  });

  it("refuses an order that is not a whole run", () => {
    expect(() => run("AAB")).toThrow("before B has finished");
    expect(() => run("AAAB")).toThrow("already finished");
  });
});
