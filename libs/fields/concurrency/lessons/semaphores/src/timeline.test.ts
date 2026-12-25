import { describe, expect, it } from "vitest";
import { checkTraceFrame, type Timeline, type TraceFrame, type TraceShape } from "@cs/visualization";
import { mapLimit } from "./map-limit";
import mapLimitSource from "./map-limit.ts?raw";
import { Semaphore } from "./semaphore";
import semaphoreSource from "./semaphore.ts?raw";
import { assign, DOWNLOADS, LIMITS, PERMIT_SHAPE, PERMITS, recordPermits, recordWorkers, RUNS, WORKER_SHAPE } from "./timeline";

/** A clock that is moved by hand, so the real code can be compared with the table tick by tick. */
function fakeClock() {
  let now = 0;
  const alarms: { at: number; ring: () => void }[] = [];
  const settle = async () => {
    for (let i = 0; i < 20; i++) await Promise.resolve();
  };
  return {
    now: () => now,
    sleep: (ticks: number) => new Promise<void>((ring) => alarms.push({ at: now + ticks, ring })),
    async run(ticks: number) {
      await settle();
      for (; now < ticks; ) {
        now++;
        for (const alarm of alarms.filter(({ at }) => at === now)) alarm.ring();
        await settle();
      }
    },
  };
}

/** Runs the five downloads with real code and notes when each started and ended. */
async function measure(start: (download: (file: (typeof DOWNLOADS)[number]) => Promise<string>) => Promise<unknown>) {
  const clock = fakeClock();
  const seen = new Map<string, number[]>();
  const all = start(async ({ id, ticks }) => {
    seen.set(id, [clock.now()]);
    await clock.sleep(ticks);
    seen.get(id)!.push(clock.now());
    return id;
  });
  await clock.run(20);
  return { times: DOWNLOADS.map(({ id }) => seen.get(id)), result: await all };
}

describe("two at a time", () => {
  const expected = RUNS.map(({ start, end }) => [start, end]);

  it("the semaphore on the page starts and ends each download when the table says", async () => {
    const limit = new Semaphore(PERMITS);
    const { times } = await measure((download) => Promise.all(DOWNLOADS.map((file) => limit.run(() => download(file)))));
    expect(times).toEqual(expected);
  });

  it("the workers do the same, and keep the results in order", async () => {
    const { times, result } = await measure((download) => mapLimit(DOWNLOADS, PERMITS, download));
    expect(times).toEqual(expected);
    expect(result).toEqual(DOWNLOADS.map(({ id }) => id));
    expect(assign().map(({ start, end }) => [start, end])).toEqual(expected);
  });

  it("gives a permit back when a job fails", async () => {
    const limit = new Semaphore(1);
    await expect(limit.run(() => Promise.reject(new Error("no")))).rejects.toThrow("no");
    expect(await limit.run(async () => "in")).toBe("in");
  });
});

it("a higher limit helps less and less", () => {
  expect(LIMITS.map(({ ms }) => ms)).toEqual([900, 500, 300, 300]);
});

it("fits its renderers and points at real lines", () => {
  const fits = (shape: TraceShape, steps: Timeline<TraceFrame>, source: string) => {
    for (const step of steps) {
      checkTraceFrame(shape, step.frame);
      expect(step.caption).not.toMatch(/undefined|NaN|null/);
      for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(source.split("\n").length);
    }
  };
  fits(PERMIT_SHAPE, recordPermits(), semaphoreSource);
  fits(WORKER_SHAPE, recordWorkers(), mapLimitSource);
});
