import { createRecorder, type Timeline } from "@/visualization";
import { arrayFrame, type ArrayFrame } from "../../domain/array-frame";

/** Example input shown in the lesson. Keep it small enough to follow by eye (6–10 items). */
export const SAMPLE = [5, 2, 8, 1, 9, 3, 7] as const;

/**
 * Record the algorithm as a timeline. Write the algorithm normally and call
 * `rec.step(frame, caption, codeLine)` at every moment worth seeing.
 *
 * Helpers: swapItems, markAt, clearMarks (see domain/array-frame.ts).
 * Marks: "focus" = looking at, "change" = modifying, "settled" = done.
 */
export function record(input: readonly number[] = SAMPLE): Timeline<ArrayFrame> {
  const rec = createRecorder<ArrayFrame>();
  const frame = arrayFrame(input);

  rec.step(frame, "TODO: describe the starting state in one plain sentence.", 1);

  // TODO: implement the algorithm and record its steps here.

  return rec.done();
}
