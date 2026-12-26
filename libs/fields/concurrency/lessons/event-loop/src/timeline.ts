import { createRecorder, defineTrace, emptyTable, traceCellKey, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { lineOf, runJobs, statusAt, timeTable, totalTicks } from "@cs/concurrency-shared";
import { EventLoop } from "./loop";
import { AWAIT_SOURCE, ORDER_SOURCE } from "./source";

const last = (list: readonly unknown[], mark: VizMark) => (list.length ? { [list.length - 1]: mark } : {});

/* ───────────────────────── Who goes first ───────────────────────── */

export const ORDER_SHAPE = defineTrace({
  stack: { label: "Call stack", vertical: true },
  table: {
    label: "In line",
    columns: [{ id: "next", label: "Next" }],
    rows: [
      { id: "micro", label: "Microtasks" },
      { id: "tasks", label: "Tasks" },
    ],
  },
  output: { label: "Console" },
});

/** Four lines that print in an order most people guess wrong. Marks: change = what this step adds; focus = what the loop looks at. */
export function recordOrder(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const loop = new EventLoop();
  const show = (caption: string, line: number | undefined, on: { stack?: VizMark; micro?: VizMark; tasks?: VizMark; output?: VizMark } = {}, action?: string) =>
    rec.step(
      {
        ...(action && { action: { text: action, mark: "focus" as const } }),
        stack: { cells: loop.stack.map((text) => ({ text })), marks: on.stack ? last(loop.stack, on.stack) : {} },
        table: {
          values: [[loop.microtasks[0]?.name ?? null], [loop.tasks[0]?.name ?? null]],
          cellMarks: { ...(on.micro && { [traceCellKey("micro", "next")]: on.micro }), ...(on.tasks && { [traceCellKey("tasks", "next")]: on.tasks }) },
        },
        output: { lines: loop.console, marks: on.output ? last(loop.console, on.output) : {} },
      },
      caption,
      line,
    );
  const at = (needle: string) => lineOf(ORDER_SOURCE, needle);

  loop.call("script", () => {
    show("Guess the order before you press play. The script starts, and it is the only thing on the call stack.", undefined, { stack: "focus" });
    loop.log("start");
    show("The first line prints at once.", at('"start"'), { output: "change" });
    loop.tasks.push({
      name: "timeout",
      run: () => {
        loop.log("timeout");
        show("It prints last. The 0 never meant “now”. It meant “as soon as everything ahead of you is done”.", at("setTimeout"), { output: "change" });
      },
    });
    show("setTimeout does not run its callback. It hands it over, and after 0 milliseconds the callback joins the line of tasks.", at("setTimeout"), { tasks: "change" });
    loop.microtasks.push({
      name: "promise",
      run: () => {
        loop.log("promise");
        show("So the promise callback prints before the timer, although it was written after it.", at("Promise"), { output: "change" });
      },
    });
    show("This promise is already done, but then does not run its callback either. It puts it in another line, the microtasks.", at("Promise"), { micro: "change" });
    loop.log("end");
    show("The script goes on to its last line. Two callbacks are ready, and neither can interrupt it.", at('"end"'), { output: "change" });
  });
  show("The script is over and the stack is empty. Only now does the event loop get to choose what runs next.", undefined, { micro: "focus", tasks: "focus" }, "stack empty: who is next?");
  while (
    loop.turn((kind) =>
      show(
        kind === "microtask" ? "Microtasks always go first, all of them, before any task gets a turn." : "No microtasks are left, so the loop takes one task: the timer's callback.",
        at(kind === "microtask" ? "Promise" : "setTimeout"),
        { stack: "focus" },
        kind === "microtask" ? "take a microtask" : "take a task",
      ),
    )
  );
  rec.step(
    {
      stack: { cells: [] },
      table: { values: emptyTable(ORDER_SHAPE) },
      output: { lines: loop.console, marks: Object.fromEntries(loop.console.map((_, i) => [i, "settled" as const])) },
      verdict: { holds: true, text: "start, end, promise, timeout" },
    },
    "First the script to its end, then the microtasks, then the tasks one by one. Every JavaScript program follows these rules.",
  );
  return rec.done();
}

/* ───────────────────────── What await does ───────────────────────── */

export const AWAIT_SHAPE = defineTrace({
  stack: { label: "Call stack", vertical: true },
  table: {
    label: "Rest of the function",
    columns: [
      { id: "a", label: "load(A)" },
      { id: "b", label: "load(B)" },
    ],
    rows: [
      { id: "outside", label: "Waiting" },
      { id: "ready", label: "Ready" },
    ],
  },
  output: { label: "Console" },
});

/** Two calls that take turns on one thread. B's answer comes back first. */
export function recordAwait(answers: readonly ("A" | "B")[] = ["B", "A"]): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const loop = new EventLoop();
  const names = ["load(A)", "load(B)"];
  const has = (list: readonly { name: string }[], name: string) => (list.some((callback) => callback.name === name) ? "after await" : null);
  const show = (caption: string, line: number | undefined, on: { stack?: VizMark; cell?: string; mark?: VizMark; output?: VizMark } = {}, action?: string) =>
    rec.step(
      {
        ...(action && { action: { text: action, mark: "focus" as const } }),
        stack: { cells: loop.stack.map((text) => ({ text })), marks: on.stack ? last(loop.stack, on.stack) : {} },
        table: { values: [names.map((name) => has(loop.outside, name)), names.map((name) => has(loop.tasks, name))], cellMarks: on.cell ? { [on.cell]: on.mark ?? "change" } : {} },
        output: { lines: loop.console, marks: on.output ? last(loop.console, on.output) : {} },
      },
      caption,
      line,
    );
  const at = (needle: string) => lineOf(AWAIT_SOURCE, needle);

  const load = (page: "A" | "B") => {
    loop.call(`load(${page})`, () => {
      loop.log(`ask ${page}`);
      show(page === "A" ? "load(A) is an ordinary call. It goes on the stack and runs line by line." : "load(B) starts while the answer for A is still on its way.", at('"ask'), { stack: "focus", output: "change" });
      loop.outside.push({
        name: `load(${page})`,
        run: () => {
          loop.log(`got ${page}`);
          show(
            page === answers[0] ? `load(${page}) goes on right after its await, with its variables as it left them.` : `Now load(${page}) goes on and finishes. It asked first and finished last.`,
            at('"got'),
            { stack: "focus", output: "change" },
          );
        },
      });
    });
    show(
      page === "A"
        ? "At await, load(A) leaves the stack. The rest of it is put aside until the answer comes, and the caller goes on."
        : "It also leaves at its await. Two requests are on their way, and the thread is not waiting for either of them.",
      at("await"),
      { cell: traceCellKey("outside", page.toLowerCase()) },
    );
  };

  loop.call("script", () => {
    show("One thread, two pages to load. Watch the call stack: it never holds more than one load at a time.", at('load("A")'), { stack: "focus" });
    load("A");
    load("B");
    loop.log("free");
    show("The script reaches its last line and ends. The thread is free now: clicks, scrolling and timers all get their turn.", at('"free"'), { output: "change" });
  });
  for (const page of answers) {
    loop.arrive(`load(${page})`);
    show(
      page === "B" ? "The answer for B comes back first. The rest of load(B) is now ready, and it gets in line like any other callback." : `The answer for ${page} is here too.`,
      undefined,
      { cell: traceCellKey("ready", page.toLowerCase()) },
      `answer for ${page} arrives`,
    );
    while (loop.turn());
  }
  rec.step(
    {
      stack: { cells: [] },
      table: { values: emptyTable(AWAIT_SHAPE) },
      output: { lines: loop.console, marks: Object.fromEntries(loop.console.map((_, i) => [i, "settled" as const])) },
      verdict: { holds: true, text: "Two loads, one thread" },
    },
    "Nothing ran at the same moment, yet both loads were in progress together. That is concurrency on one thread: taking turns, and changing places only at an await.",
  );
  return rec.done();
}

/* ───────────────────── One by one, or together ───────────────────── */

/** Three requests, in ticks of 100 ms. */
export const REQUESTS = [
  { id: "user", ticks: 3 },
  { id: "orders", ticks: 4 },
  { id: "news", ticks: 2 },
];
const ONE_BY_ONE = runJobs(REQUESTS, 1);
const TOGETHER = runJobs(REQUESTS);
export const ONE_BY_ONE_MS = totalTicks(ONE_BY_ONE) * 100;
export const TOGETHER_MS = totalTicks(TOGETHER) * 100;

export const PLAN_SHAPE = timeTable("× 100 ms", REQUESTS.map(({ id }) => [id, id] as const), totalTicks(ONE_BY_ONE));

/** The same three requests awaited one after another, then with Promise.all. Marks: focus = on its way; settled = answered. */
export function recordPlans(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const columns = totalTicks(ONE_BY_ONE);
  /** The table after `ticks` ticks of a run. */
  const frame = (runs: typeof ONE_BY_ONE, ticks: number): TraceFrame => {
    const cellMarks: Record<string, VizMark> = {};
    const values = runs.map((run) =>
      Array.from({ length: columns }, (_, tick) => {
        if (tick >= ticks || statusAt(run, tick) !== "runs") return null;
        cellMarks[traceCellKey(run.id, `t${tick + 1}`)] = run.end <= ticks ? "settled" : "focus";
        return "loads";
      }),
    );
    return { table: { values, cellMarks } };
  };
  rec.step(frame(ONE_BY_ONE, 0), "A page needs three answers: the user takes 300 ms, the orders 400 ms and the news 200 ms. Each column is 100 ms.");
  const SAY = [
    "With one await after another, the first request goes out and the function stops there. The other two have not even been sent.",
    "Only when the user is here does the request for the orders go out.",
    "And the news goes last.",
  ];
  ONE_BY_ONE.forEach((run, i) => rec.step(frame(ONE_BY_ONE, run.end), SAY[i]!));
  rec.step(
    { ...frame(ONE_BY_ONE, columns), verdict: { holds: false, text: `${ONE_BY_ONE_MS} ms: 300 + 400 + 200` } },
    "The waiting times add up. Yet no request needed the answer of another one.",
  );
  rec.step(frame(TOGETHER, 2), "Now start all three first, and then wait for them with one Promise.all. After 200 ms the news is here already.");
  rec.step(
    { ...frame(TOGETHER, totalTicks(TOGETHER)), verdict: { holds: true, text: `${TOGETHER_MS} ms: only the slowest counts` } },
    "The page is ready as soon as the slowest answer is in. Await one by one only when a request needs the answer before it.",
  );
  return rec.done();
}
