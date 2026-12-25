import { createRecorder, emptyTable, traceCellKey, type Timeline, type TraceFrame } from "@cs/visualization";
import { runTurns, timeTable, type TurnStep } from "@cs/__FIELD__-shared";

/** One row per worker or shared value, one column per turn. It never changes during the lesson. */
export const TABLE = timeTable("Turn", [["A", "A"], ["B", "B"], ["count", "count"]], 2);

const STEPS: readonly TurnStep<{ count: number }, null>[] = [{ name: "add", run: (shared) => void shared.count++ }];

/**
 * Record the lesson as steps. Let real code decide what happens (runTurns, runJobs or the lesson's own model), so
 * the steps come from the run, not from hand-written frames.
 *
 * Marks: "focus" = whose turn it is; "change" = what this step writes; "settled" = finished; "dim" = waiting.
 */
export function recordRun(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const values = emptyTable(TABLE);
  rec.step({ table: { values } }, "TODO: who runs at the same time, and what they share.");
  for (const { turn, worker, step, shared } of runTurns(STEPS, ["A", "B"], { count: 0 }, () => null)) {
    values[worker === "A" ? 0 : 1]![turn] = step;
    values[2]![turn] = String(shared.count);
    rec.step({ table: { values, cellMarks: { [traceCellKey(worker, `t${turn + 1}`)]: "change" } } }, "TODO: what happens in this turn, in words.");
  }
  return rec.done();
}
