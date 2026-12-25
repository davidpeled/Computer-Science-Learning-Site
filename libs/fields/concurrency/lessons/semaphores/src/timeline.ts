import { createRecorder, emptyTable, traceCellKey, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { lineOf, mostAtOnce, runJobs, statusAt, timeTable, totalTicks } from "@cs/concurrency-shared";
import mapLimitSource from "./map-limit.ts?raw";
import semaphoreSource from "./semaphore.ts?raw";

/** Five downloads, in ticks of 100 ms. They all want to start at once. */
export const DOWNLOADS = [
  { id: "a", ticks: 3 },
  { id: "b", ticks: 1 },
  { id: "c", ticks: 2 },
  { id: "d", ticks: 2 },
  { id: "e", ticks: 1 },
];
export const PERMITS = 2;
export const RUNS = runJobs(DOWNLOADS, PERMITS);
const TICKS = totalTicks(RUNS);

const name = (id: string) => id.toUpperCase();
const list = (ids: readonly string[]) => (ids.length < 2 ? ids.map(name).join("") : `${ids.slice(0, -1).map(name).join(", ")} and ${name(ids.at(-1)!)}`);

/** Permits nobody holds during a tick. */
const freeAt = (tick: number) => PERMITS - RUNS.filter((run) => statusAt(run, tick) === "runs").length;

/* ───────────────────────── The semaphore ───────────────────────── */

export const PERMIT_SHAPE = timeTable("× 100 ms", [...DOWNLOADS.map(({ id }) => [id, `File ${name(id)}`] as const), ["free", "Free permits"]], TICKS);

/** One step per moment. Marks: change = just started; focus = running; dim = waiting; settled = finished. */
export function recordPermits(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const frame = (ticks: number, over = false): TraceFrame => {
    const values = emptyTable(PERMIT_SHAPE);
    const cellMarks: Record<string, VizMark> = {};
    for (let tick = 0; tick < ticks; tick++) {
      RUNS.forEach((run, row) => {
        const status = statusAt(run, tick);
        if (status === "done") return;
        values[row]![tick] = status === "waits" ? "waits" : "loads";
        cellMarks[traceCellKey(run.id, `t${tick + 1}`)] = status === "waits" ? "dim" : over || run.end < ticks ? "settled" : run.start === ticks - 1 ? "change" : "focus";
      });
      values[DOWNLOADS.length]![tick] = String(freeAt(tick));
    }
    return { table: { values, cellMarks } };
  };
  const at = (needle: string) => lineOf(semaphoreSource, needle);
  const handOver = [at("this.line.shift"), at("if (next) next()")];

  rec.step(frame(0), "Five files to download, and a semaphore with 2 permits. All five ask for one at the same moment.", at("this.free = permits"));
  for (let tick = 0; tick < TICKS; tick++) {
    const started = RUNS.filter((run) => run.start === tick).map((run) => run.id);
    const ended = RUNS.filter((run) => run.end === tick).map((run) => run.id);
    const waiting = RUNS.filter((run) => statusAt(run, tick) === "waits").map((run) => run.id);
    const free = freeAt(tick);
    const caption =
      tick === 0
        ? `${list(started)} get the two permits and start. ${list(waiting)} stand in line.`
        : ended.length === 0
          ? "Nothing is finished in this moment, so nothing new may start."
          : started.length > 0
            ? `${list(ended)} ${ended.length > 1 ? "are" : "is"} done and ${ended.length > 1 ? "pass their permits" : "passes its permit"} on. ${list(started)} ${started.length > 1 ? "start" : "starts"} at once.`
            : `${list(ended)} ${ended.length > 1 ? "are" : "is"} done and nobody is waiting, so ${free === 1 ? "one permit is" : "the permits are"} free again.`;
    rec.step(frame(tick + 1), caption, tick === 0 ? [at("this.free > 0"), at("this.free -= 1"), at("new Promise")] : ended.length === 0 ? undefined : started.length > 0 ? handOver : at("this.free += 1"));
  }
  rec.step(
    { ...frame(TICKS, true), verdict: { holds: true, text: `${TICKS * 100} ms, never more than ${mostAtOnce(RUNS)} at once` } },
    `One by one would take ${totalTicks(runJobs(DOWNLOADS, 1)) * 100} ms. The server saw ${PERMITS} downloads at a time at most, and as long as somebody was waiting, no permit lay idle.`,
  );
  return rec.done();
}

/* ───────────────────────── Workers and a list ───────────────────────── */

export const WORKER_SHAPE = timeTable("× 100 ms", [["w1", "Worker 1"], ["w2", "Worker 2"]], TICKS, { input: { label: "Files" } });

/** Which worker takes each file: the one that is free, the first one if both are. */
export function assign(): { id: string; worker: number; start: number; end: number }[] {
  const freeFrom = Array.from({ length: PERMITS }, () => 0);
  return DOWNLOADS.map(({ id, ticks }) => {
    const start = Math.min(...freeFrom);
    const worker = freeFrom.indexOf(start);
    freeFrom[worker] = start + ticks;
    return { id, worker, start, end: start + ticks };
  });
}

/** The same downloads, seen from the workers. */
export function recordWorkers(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const taken = assign();
  const cells = DOWNLOADS.map(({ id }) => name(id));
  const frame = (ticks: number, over = false): TraceFrame => {
    const values = emptyTable(WORKER_SHAPE);
    const cellMarks: Record<string, VizMark> = {};
    for (const { id, worker, start, end } of taken) {
      for (let tick = start; tick < Math.min(end, ticks); tick++) {
        values[worker]![tick] = name(id);
        cellMarks[traceCellKey(`w${worker + 1}`, `t${tick + 1}`)] = over || end < ticks ? "settled" : start === ticks - 1 ? "change" : "focus";
      }
    }
    const head = taken.filter(({ start }) => start < ticks).length;
    const marks = Object.fromEntries(taken.slice(0, head).map(({ start }, i) => [i, start === ticks - 1 ? ("change" as const) : ("dim" as const)]));
    return { input: { cells, head, marks }, table: { values, cellMarks } };
  };
  const at = (needle: string) => lineOf(mapLimitSource, needle);
  rec.step(frame(0), "Here is the same limit from the other side: not five downloads that ask for permission, but two workers and one list. The arrow is next, the first file nobody has taken.", [at("let next"), at("Array.from")]);
  for (let tick = 0; tick < TICKS; tick++) {
    const started = taken.filter(({ start }) => start === tick);
    if (started.length === 0) continue;
    rec.step(
      frame(tick + 1),
      tick === 0
        ? "Each worker takes the next file and moves the arrow. Taking a number and adding one happen without an await in between, so two workers never take the same file."
        : `${started.map(({ worker, id }) => `Worker ${worker + 1} is free and takes ${name(id)}`).join(". ")}.`,
      [at("next++"), at("await work")],
    );
  }
  rec.step(
    { ...frame(TICKS, true), verdict: { holds: true, text: `${TICKS * 100} ms, the same as before` } },
    "The list is empty, so both workers go home. The files were loaded at the same moments as with the semaphore. Use whichever is easier to read.",
    [at("while (next"), at("return results")],
  );
  return rec.done();
}

/** What each limit gives for the five downloads: how long it takes and how many run at once. */
export const LIMITS = [1, 2, 3, 5].map((limit) => {
  const runs = runJobs(DOWNLOADS, limit);
  return { limit, ms: totalTicks(runs) * 100, atOnce: mostAtOnce(runs) };
});
