import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { defineTrace, type TraceFrame, type TraceShape } from "@cs/__FIELD__-shared";

/** The input the lesson runs on: tokens for a parser, characters for a lexer. */
export const INPUT = ["id", "+", "id", "$"];

/**
 * The parts of the trace, fixed for the whole run: any of stack, input, table and output. Every step must fill
 * each part declared here, and only those (checkTraceFrame says which is missing).
 */
export const SHAPE: TraceShape = defineTrace({
  stack: { label: "Stack" },
  input: { label: "Input" },
  output: { label: "Output" },
});

/**
 * Record the lesson as steps, one per move of the pass (shift, reduce, emit, push, pop). Compute them with real
 * code (from @cs/__FIELD__-shared, or the lesson's own algorithm) so the steps come from the run, not from
 * hand-written frames.
 *
 * Marks: "focus" = what the pass looks at; "change" = what it just did; "settled" = final; "dim" = consumed.
 */
export function recordRun(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const stack: string[] = ["$"];
  const lines: string[] = [];
  const frame = (read: number, action?: string): TraceFrame => {
    const marks: Record<number, VizMark> = {};
    INPUT.forEach((_, i) => {
      if (i < read) marks[i] = "dim";
    });
    if (read < INPUT.length) marks[read] = "focus";
    return {
      ...(action && { action: { text: action, mark: "change" as VizMark } }),
      stack: { cells: stack.map((text) => ({ text })), marks: { [stack.length - 1]: "focus" } },
      input: { cells: [...INPUT], head: read, marks },
      output: { lines: [...lines], ...(lines.length > 0 && { marks: { [lines.length - 1]: "change" as VizMark } }) },
    };
  };
  rec.step(frame(0), "TODO: the input, before the pass starts.");
  INPUT.slice(0, -1).forEach((token, i) => {
    stack.push(token);
    lines.push(`read ${token}`);
    rec.step(frame(i + 1, `shift ${token}`), `TODO: what the pass does with ${token}, and why.`);
  });
  rec.step({ ...frame(INPUT.length - 1), verdict: { holds: true, text: "TODO: the verdict" } }, "TODO: the payoff, in words.");
  return rec.done();
}
