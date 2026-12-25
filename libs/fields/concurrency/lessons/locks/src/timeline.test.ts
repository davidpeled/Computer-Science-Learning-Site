import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame, type Timeline, type TraceFrame, type TraceShape } from "@cs/visualization";
import { totalTicks } from "@cs/concurrency-shared";
import { Mutex } from "./mutex";
import mutexSource from "./mutex.ts?raw";
import { SMALL_SOURCE, WHOLE_SOURCE } from "./source";
import { AMOUNTS, COST_SHAPE, LINE_SHAPE, NamedLock, ONE_LOCK, PAYMENTS, recordCost, recordLine, recordWithdrawals, SMALL_ORDER, SMALL_SHAPE, START_BALANCE, TWO_LOCKS, WHOLE_ORDER, WHOLE_SHAPE, withdraw } from "./timeline";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const fits = (shape: TraceShape, steps: Timeline<TraceFrame>, source = "") => {
  for (const step of steps) {
    checkTraceFrame(shape, step.frame);
    expect(step.caption).not.toMatch(/undefined|NaN|null/);
    for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(source.split("\n").length);
  }
};

describe("the lock", () => {
  it("lets one in at a time, in the order they came, like the named one on the page", async () => {
    const lock = new Mutex();
    const named = new NamedLock();
    const entered: string[] = [];
    let inside = 0;
    const names = ["A", "B", "C"];
    await Promise.all(
      names.map((name) =>
        lock.run(async () => {
          expect(++inside).toBe(1);
          entered.push(name);
          await wait(2);
          inside--;
        }),
      ),
    );
    names.forEach((name) => named.acquire(name));
    names.forEach(() => named.release());
    expect(entered).toEqual(named.entered);
    expect(named.inside).toBe(null);
  });

  it("does not let a newcomer in while it is being handed over", async () => {
    const lock = new Mutex();
    const entered: string[] = [];
    await lock.acquire();
    const second = lock.run(async () => void entered.push("second"));
    lock.release();
    const newcomer = lock.run(async () => void entered.push("newcomer"));
    await Promise.all([second, newcomer]);
    expect(entered).toEqual(["second", "newcomer"]);
  });

  it("is released when the job fails", async () => {
    const lock = new Mutex();
    await expect(lock.run(() => Promise.reject(new Error("no")))).rejects.toThrow("no");
    expect(await lock.run(async () => "in")).toBe("in");
  });
});

describe("two withdrawals", () => {
  const paidBy = async (source: string) => {
    let balance = START_BALANCE;
    const db = { get: async () => balance, set: async (_: string, value: number) => void (balance = value) };
    const js = ts.transpile(source, { target: ts.ScriptTarget.ES2022 });
    const run = new Function("db", "lock", `${js}\nreturn withdraw;`)(db, new Mutex()) as (amount: number) => Promise<string>;
    const amounts = Object.values(AMOUNTS);
    const answers = await Promise.all(amounts.map(run));
    return { balance, paid: amounts.filter((_, i) => answers[i] === "paid").reduce((sum, amount) => sum + amount, 0) };
  };

  it("end on the page the way the real code ends", async () => {
    const end = (whole: boolean, order: string) => {
      const { balance, paid } = withdraw(whole, order).at(-1)!.shared;
      return { balance, paid };
    };
    expect(await paidBy(SMALL_SOURCE)).toEqual(end(false, SMALL_ORDER));
    expect(await paidBy(WHOLE_SOURCE)).toEqual(end(true, WHOLE_ORDER));
    expect([end(false, SMALL_ORDER).paid, end(true, WHOLE_ORDER).paid]).toEqual([130, 80]);
  });
});

it("a lock per account never lets two payments for one account run together", () => {
  expect([totalTicks(ONE_LOCK), totalTicks(TWO_LOCKS)]).toEqual([8, 4]);
  for (const a of TWO_LOCKS) for (const b of TWO_LOCKS) if (a !== b && a.key === b.key) expect(a.end <= b.start || b.end <= a.start).toBe(true);
  expect(TWO_LOCKS).toHaveLength(PAYMENTS.length);
});

it("fits its renderers and points at real lines", () => {
  fits(LINE_SHAPE, recordLine(), mutexSource);
  fits(SMALL_SHAPE, recordWithdrawals(false), SMALL_SOURCE);
  fits(WHOLE_SHAPE, recordWithdrawals(true), WHOLE_SOURCE);
  fits(COST_SHAPE, recordCost());
});
