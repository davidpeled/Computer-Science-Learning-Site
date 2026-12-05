import { describe, expect, it } from "vitest";
import { SOURCE } from "./source";
import { KM, SIZES, distanceTable, record } from "./timeline";

describe("quadratic space: a distance table", () => {
  const steps = record();
  const last = steps.at(-1)!.frame;

  it("builds a symmetric n × n table with zeros on the diagonal", () => {
    const table = distanceTable(KM);
    expect(table).toHaveLength(KM.length);
    table.forEach((row, i) => {
      expect(row).toHaveLength(KM.length);
      expect(row[i]).toBe(0);
      row.forEach((value, j) => expect(value).toBe(table[j]![i]));
    });
    expect(table[0]).toEqual([0, 3, 7, 12]);
  });

  it("plots n² slots per run and ends on the n² curve", () => {
    expect(last.points.map((p) => [p.n, p.cost])).toEqual([KM.length, ...SIZES].map((n) => [n, n * n]));
    expect(last.marks.quadratic).toBe("accent");
  });

  it("points every step at a real line", () => {
    const count = SOURCE.split("\n").length;
    for (const step of steps) for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(count);
  });
});
