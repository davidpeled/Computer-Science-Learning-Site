import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame } from "@cs/visualization";
import { BoundedQueue } from "./bounded-queue";
import queueSource from "./bounded-queue.ts?raw";
import { runPipeline } from "./pipeline";
import { STOP_SOURCE } from "./source";
import { backlog, PIPE_SHAPE, recordPipeline, SIZE, TICKS } from "./timeline";

const settle = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};

describe("the bounded queue", () => {
  it("makes put wait while it is full, and lets it go on after a take", async () => {
    const queue = new BoundedQueue<number>(2);
    const through: number[] = [];
    for (const item of [1, 2, 3]) void queue.put(item).then(() => through.push(item));
    await settle();
    expect(through).toEqual([1, 2]);
    expect(await queue.take()).toBe(1);
    await settle();
    expect(through).toEqual([1, 2, 3]);
    expect([await queue.take(), await queue.take()]).toEqual([2, 3]);
  });

  it("makes take wait while it is empty, first come first served", async () => {
    const queue = new BoundedQueue<string>(1);
    const both = Promise.all([queue.take(), queue.take()]);
    await queue.put("a");
    await queue.put("b");
    expect(await both).toEqual(["a", "b"]);
  });

  it("stops every consumer with one last item each", async () => {
    const saved: number[] = [];
    const queue = new BoundedQueue<unknown>(2);
    async function* readFile() {
      yield* [1, 2, 3, 4, 5];
    }
    const { producer, consumer } = new Function("queue", "readFile", "save", `${ts.transpile(STOP_SOURCE, { target: ts.ScriptTarget.ES2022 })}\nreturn { producer, consumer };`)(
      queue,
      readFile,
      async (row: number) => void saved.push(row),
    ) as { producer: (consumers: number) => Promise<void>; consumer: () => Promise<void> };
    await Promise.all([producer(2), consumer(), consumer()]);
    expect(saved.sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe("the pipeline on the page", () => {
  it("never goes over the limit, loses nothing and keeps the order", () => {
    for (const size of [1, 2, 5]) {
      const ticks = runPipeline(size, 200);
      expect(Math.max(...ticks.map(({ queue }) => queue.length))).toBe(size);
      const taken = ticks.flatMap(({ took }) => took ?? []);
      expect(taken).toEqual(taken.map((_, i) => i + 1));
      expect(taken).toHaveLength(100);
    }
  });

  it("without a limit grows by one every two ticks", () => {
    expect(runPipeline(Infinity, 200).at(-1)!.queue).toHaveLength(100);
    expect(backlog(1000, 900, 3600)).toBe(360_000);
  });

  it("fills up and makes the producer wait within the steps shown", () => {
    expect(runPipeline(SIZE, TICKS).filter(({ held }) => held !== null).length).toBeGreaterThan(1);
  });
});

it("fits its renderer and points at real lines", () => {
  for (const step of [...recordPipeline(SIZE), ...recordPipeline(Infinity)]) {
    checkTraceFrame(PIPE_SHAPE, step.frame);
    expect(step.caption).not.toMatch(/undefined|NaN|null|Infinity/);
    for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(queueSource.split("\n").length);
  }
});
