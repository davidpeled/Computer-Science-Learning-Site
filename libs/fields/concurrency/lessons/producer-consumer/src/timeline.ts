import { createRecorder, emptyTable, traceCellKey, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { lineOf, timeTable } from "@cs/concurrency-shared";
import queueSource from "./bounded-queue.ts?raw";
import { runPipeline } from "./pipeline";

export const SIZE = 2;
export const TICKS = 7;
const ROWS = [
  ["producer", "Producer"],
  ["consumer", "Consumer"],
  ["length", "In the queue"],
] as const;
export const PIPE_SHAPE = timeTable("Moment", ROWS, TICKS, { input: { label: "Queue, front first" } });

/** The same two sides with a queue of `size`. Marks: change = goes into the queue; focus = taken out; dim = has to wait. */
export function recordPipeline(size: number): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const ticks = runPipeline(size, TICKS);
  const bounded = Number.isFinite(size);
  const frame = (count: number, only?: "length"): TraceFrame => {
    const values = emptyTable(PIPE_SHAPE);
    ticks.slice(0, count).forEach((tick, i) => {
      values[0]![i] = tick.held !== null ? `holds ${tick.held}` : `makes ${tick.put}`;
      values[1]![i] = tick.took !== null ? `takes ${tick.took}` : tick.works !== null ? `uses ${tick.works}` : "waits";
      values[2]![i] = String(tick.queue.length);
    });
    const now = ticks[count - 1];
    const column = `t${count}`;
    const cellMarks: Record<string, VizMark> = {};
    if (only) for (let i = 1; i <= count; i++) cellMarks[traceCellKey("length", `t${i}`)] = bounded ? "settled" : "change";
    else if (now) {
      cellMarks[traceCellKey("producer", column)] = now.held !== null ? "dim" : "change";
      cellMarks[traceCellKey("consumer", column)] = "focus";
    }
    const queue = now?.queue ?? [];
    const added = now && !only ? queue.indexOf(now.held ?? now.put!) : -1;
    return { input: queue.length > 0 ? { cells: queue.map(String), marks: added >= 0 ? { [added]: "change" } : {} } : { cells: ["empty"], marks: { 0: "dim" } }, table: { values, cellMarks } };
  };
  const at = (needle: string) => lineOf(queueSource, needle);
  const PUT = [at("this.items.length < this.size"), at("this.items.push(item)")];
  const TAKE = at("const item = this.items.shift()");
  const FULL = at("full: wait");
  const line = (value: number | readonly number[]) => (bounded ? value : undefined);

  rec.step(
    frame(0),
    bounded
      ? `The producer makes one item in each moment. The consumer needs two moments for each. Between them is a queue with room for ${size}.`
      : "The same two sides, but now the queue takes everything. put never has to wait.",
    line(at("this.size = size")),
  );
  ticks.forEach((tick, i) => {
    let caption: string;
    if (tick.held !== null) {
      const goesIn = tick.queue.includes(tick.held);
      if (goesIn) caption = `The consumer takes ${tick.took}. That makes room, so ${tick.held} goes in and the producer may go on.`;
      else caption = `The queue is full. The producer has made ${tick.held} and must wait with it. This is backpressure: the slow side slows the fast side down.`;
    } else if (i === 0) caption = `The producer puts ${tick.put} in, and the consumer takes it out right away.`;
    else if (tick.took !== null) caption = `The consumer is done and takes ${tick.took}, the oldest one. Meanwhile the producer has added ${tick.put}.`;
    else caption = `The producer adds ${tick.put} while the consumer is still busy with ${tick.works}. ${tick.queue.length === 1 ? "One item waits" : `${tick.queue.length} items wait`} in the queue.`;
    rec.step(frame(i + 1), caption, line(tick.held !== null ? (tick.took !== null ? [TAKE, at("there is room again")] : FULL) : tick.took !== null ? [...PUT, TAKE] : PUT));
  });
  const longest = Math.max(...ticks.map((tick) => tick.queue.length));
  rec.step(
    { ...frame(TICKS, "length"), verdict: { holds: bounded, text: bounded ? `Never more than ${longest} in the queue` : `${longest} in the queue, and growing` } },
    bounded
      ? "From here on the producer runs at the speed of the consumer. The queue never holds more than its limit, however long this goes on."
      : "The queue gets one longer every two moments and never shorter. Nothing is wrong yet, and that is the trouble. The program works until the memory is full.",
  );
  return rec.done();
}

/** Items left in a queue without a limit when more come in than go out, per second. */
export const backlog = (inPerSecond: number, outPerSecond: number, seconds: number) => Math.max(0, inPerSecond - outPerSecond) * seconds;
