import ts from "typescript";
import { describe, expect, it } from "vitest";
import { checkTraceFrame, type Timeline, type TraceFrame, type TraceShape } from "@cs/visualization";
import { AWAIT_SOURCE, ONE_BY_ONE_SOURCE, ORDER_SOURCE, TOGETHER_SOURCE } from "./source";
import { AWAIT_SHAPE, ONE_BY_ONE_MS, ORDER_SHAPE, PLAN_SHAPE, recordAwait, recordOrder, recordPlans, REQUESTS, TOGETHER_MS } from "./timeline";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Runs the code on the page for real, and returns what it printed. */
async function printed(source: string, fetchPage: (page: string) => Promise<void> = async () => {}): Promise<string[]> {
  const lines: string[] = [];
  new Function("console", "fetchPage", ts.transpile(source, { target: ts.ScriptTarget.ES2022 }))({ log: (line: string) => lines.push(line) }, fetchPage);
  await wait(80);
  return lines;
}

const fits = (shape: TraceShape, steps: Timeline<TraceFrame>, source = "") => {
  for (const step of steps) {
    checkTraceFrame(shape, step.frame);
    expect(step.caption).not.toMatch(/undefined|NaN|null/);
    for (const line of [step.line ?? []].flat()) expect(line).toBeLessThanOrEqual(source.split("\n").length);
  }
};

describe("the event loop lesson", () => {
  it("prints in the order real JavaScript does", async () => {
    expect(recordOrder().at(-1)!.frame.output!.lines).toEqual(await printed(ORDER_SOURCE));
  });

  it("takes turns at await like real JavaScript does", async () => {
    const real = await printed(AWAIT_SOURCE, (page) => wait(page === "A" ? 40 : 5));
    expect(recordAwait().at(-1)!.frame.output!.lines).toEqual(real);
    expect(real).toEqual(["ask A", "ask B", "free", "got B", "got A"]);
  });

  it("starts requests one by one, or all together, like the code says", async () => {
    const startedBeforeAnswer = async (source: string) => {
      let started = 0;
      const ask = () => new Promise(() => started++);
      void new Function("getUser", "getOrders", "getNews", `return (async () => { ${ts.transpile(source, { target: ts.ScriptTarget.ES2022 })} })()`)(ask, ask, ask);
      await wait(5);
      return started;
    };
    expect(await startedBeforeAnswer(ONE_BY_ONE_SOURCE)).toBe(1);
    expect(await startedBeforeAnswer(TOGETHER_SOURCE)).toBe(REQUESTS.length);
    expect([ONE_BY_ONE_MS, TOGETHER_MS]).toEqual([900, 400]);
  });

  it("fits its renderers and points at real lines", () => {
    fits(ORDER_SHAPE, recordOrder(), ORDER_SOURCE);
    fits(AWAIT_SHAPE, recordAwait(), AWAIT_SOURCE);
    fits(PLAN_SHAPE, recordPlans());
  });
});
