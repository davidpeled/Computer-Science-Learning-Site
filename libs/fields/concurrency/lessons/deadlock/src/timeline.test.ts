import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkAutomatonFrame } from "@cs/visualization";
import { ORDERED_SOURCE, SELF_SOURCE, UNSAFE_SOURCE } from "./source";
import { CIRCLE_PICTURE, ORDERED_PICTURE, recordCircle, recordEverySituation, recordOrdered } from "./timeline";
import { reach, SAME_ORDER, SENDER_FIRST } from "./transfers";

/** A small lock, like the one the locks lesson builds. */
class Mutex {
  private busy = false;
  private line: (() => void)[] = [];
  async acquire() {
    if (this.busy) await new Promise<void>((letIn) => this.line.push(letIn));
    this.busy = true;
  }
  release() {
    const next = this.line.shift();
    if (next) next();
    else this.busy = false;
  }
  async run<T>(job: () => Promise<T>) {
    await this.acquire();
    try {
      return await job();
    } finally {
      this.release();
    }
  }
}

const js = (source: string) => ts.transpile(source, { target: ts.ScriptTarget.ES2022 });
const endsIn = async (work: Promise<unknown>, ms = 30) => Promise.race([work.then(() => true), new Promise<false>((resolve) => setTimeout(() => resolve(false), ms))]);

async function transferBoth(source: string) {
  const ana = { id: 1, balance: 100, lock: new Mutex() };
  const ben = { id: 2, balance: 100, lock: new Mutex() };
  const definition = source.slice(0, source.indexOf("\n}") + 2);
  const transfer = new Function(`${js(definition)}\nreturn transfer;`)() as (from: typeof ana, to: typeof ana, amount: number) => Promise<void>;
  const ended = await endsIn(Promise.all([transfer(ana, ben, 10), transfer(ben, ana, 5)]));
  return { ended, balances: [ana.balance, ben.balance] };
}

describe("two transfers", () => {
  it("really hang when each locks its sender first, and end when both use one order", async () => {
    expect(await transferBoth(UNSAFE_SOURCE)).toEqual({ ended: false, balances: [100, 100] });
    expect(await transferBoth(ORDERED_SOURCE)).toEqual({ ended: true, balances: [95, 105] });
  });

  it("have one trap on the map without the rule, and none with it", () => {
    expect(reach(SENDER_FIRST).stuck).toEqual(["s11"]);
    expect(reach(SAME_ORDER).stuck).toEqual([]);
    expect(CIRCLE_PICTURE.states).toHaveLength(9);
    expect(ORDERED_PICTURE.states).toHaveLength(8);
  });
});

it("a function that waits for a lock it already holds never ends", async () => {
  const payAll = new Function("lock", "save", `${js(SELF_SOURCE)}\nreturn payAll;`)(new Mutex(), async () => {}) as (amounts: number[]) => Promise<void>;
  expect(await endsIn(payAll([1]))).toBe(false);
});

it("fits its renderers and points at real lines", () => {
  const check = (steps: readonly { caption: string; line?: number | readonly number[] }[], source: string) => {
    for (const step of steps) {
      expect(step.caption).not.toMatch(/undefined|NaN|null/);
      for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(source.split("\n").length);
    }
  };
  for (const { frame } of recordCircle()) {
    const ids = new Set([...frame.nodes, ...frame.edges].map(({ id }) => id));
    for (const id of [...Object.keys(frame.marks), ...(frame.hidden ?? [])]) expect(ids).toContain(id);
    for (const id of Object.keys(frame.marks)) expect(frame.hidden).not.toContain(id);
  }
  recordEverySituation().forEach((step) => checkAutomatonFrame(CIRCLE_PICTURE, step.frame));
  recordOrdered().forEach((step) => checkAutomatonFrame(ORDERED_PICTURE, step.frame));
  check(recordCircle(), UNSAFE_SOURCE);
  check(recordEverySituation(), UNSAFE_SOURCE);
  check(recordOrdered(), ORDERED_SOURCE);
});
