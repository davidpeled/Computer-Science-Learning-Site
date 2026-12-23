import { describe, expect, it } from "vitest";
import { checkAutomatonFrame, checkTraceFrame } from "@cs/visualization";
import { explore } from "@cs/formal-verification-shared";
import { LOCKED_SOURCE, UNSAFE_SOURCE } from "./source";
import { LOCKED_PICTURE, ORDER_TABLE, recordEveryOrder, recordLocked, recordOrders, UNSAFE_PICTURE } from "./timeline";
import { everyOrder, isOver, LOCKED, orders, twoVisits, UNSAFE } from "./visits";

const linesFit = (steps: readonly { line?: number | readonly number[]; caption: string }[], source: string) => {
  for (const step of steps) {
    expect(step.caption).not.toMatch(/undefined|NaN|null/);
    for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(source.split("\n").length);
  }
};

describe("two requests at once", () => {
  it("lose a visit in 4 of 6 orders without a lock, and in none with one", () => {
    const unsafe = everyOrder(UNSAFE);
    expect(unsafe).toHaveLength(6);
    expect(unsafe.filter((run) => run.visits === 1)).toHaveLength(4);
    expect(new Set(everyOrder(LOCKED).map((run) => run.visits))).toEqual(new Set([2]));
  });

  it("really run like the code on the page", async () => {
    const run = async (source: string) => {
      const body = source.split("\n").slice(0, source.split("\n").indexOf("}") + 1).join("\n");
      let visits = 0;
      const waiting: (() => void)[] = [];
      let busy = false;
      const db = { get: async () => visits, set: async (_: string, value: number) => void (visits = value) };
      const lock = {
        acquire: () => new Promise<void>((resolve) => (busy ? waiting.push(resolve) : ((busy = true), resolve()))),
        release: () => (waiting.length ? waiting.shift()!() : (busy = false)),
      };
      const countVisit = new Function("db", "lock", `${body}\nreturn countVisit;`)(db, lock) as () => Promise<void>;
      await Promise.all([countVisit(), countVisit()]);
      return visits;
    };
    expect(await run(UNSAFE_SOURCE)).toBe(1);
    expect(await run(LOCKED_SOURCE)).toBe(2);
  });

  it("counts orders like the table says", () => {
    expect([1, 2, 5, 10, 20].map(orders)).toEqual([2n, 6n, 252n, 184756n, 137846528820n]);
    expect(everyOrder(UNSAFE)).toHaveLength(Number(orders(2)));
  });

  it("with a lock end in one state only", () => {
    const { states } = explore(twoVisits(LOCKED));
    const system = twoVisits(LOCKED);
    const ends = [...states.values()].filter((state) => system.moves(state).length === 0);
    expect(ends).toHaveLength(1);
    expect(isOver(ends[0]!, LOCKED) && ends[0]!.visits === 2).toBe(true);
  });
});

describe("the players", () => {
  it("fit their renderers and point at real lines", () => {
    const table = recordOrders();
    table.forEach((step) => checkTraceFrame(ORDER_TABLE, step.frame));
    linesFit(table, UNSAFE_SOURCE);
    const all = recordEveryOrder();
    all.forEach((step) => checkAutomatonFrame(UNSAFE_PICTURE, step.frame));
    linesFit(all, "");
    const locked = recordLocked();
    locked.forEach((step) => checkAutomatonFrame(LOCKED_PICTURE, step.frame));
    linesFit(locked, LOCKED_SOURCE);
  });

  it("end the first order right and the second one wrong", () => {
    expect(recordOrders().flatMap((step) => (step.frame.verdict ? [step.frame.verdict.holds] : []))).toEqual([true, false]);
  });
});
