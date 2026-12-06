import { createRecorder, type Timeline } from "@cs/visualization";
import { automatonFrame, defineAutomaton, transitionKey, type AutomatonFrame } from "@cs/__FIELD__-shared";

/** The machine, placed by hand (x and y in percent of the stage). It never changes during the lesson. */
export const MACHINE = defineAutomaton(
  [
    { id: "q0", label: "q0", x: 25, y: 50, start: true },
    { id: "q1", label: "q1", x: 75, y: 50, accept: true },
  ],
  [
    { from: "q0", to: "q1", label: "a" },
    { from: "q1", to: "q1", label: "a" },
  ],
);

/**
 * Record the lesson as steps: each one marks states and arrows, moves the head along the tape and, at the end,
 * says the verdict in words. Run the machine with real code (runDfa / runNfa from @cs/__FIELD__-shared, or the
 * lesson's own algorithm) so the steps come from the run, not from hand-written frames.
 *
 * Marks: "focus" = the current state, and the arrow being taken; "change" = what this step adds; "settled" =
 * finished or accepted; "dim" = out of play.
 */
export function recordRun(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const cells = ["a"];
  rec.step(automatonFrame({ marks: { q0: "focus" }, tape: { label: "Input", cells, head: 0 } }), "TODO: start in the start state, before reading anything.");
  rec.step(
    automatonFrame({ marks: { q1: "focus" }, edgeMarks: { [transitionKey("q0", "q1")]: "focus" }, tape: { label: "Input", cells, head: 1, marks: { 0: "dim" } }, result: { accepted: true } }),
    "TODO: the payoff, in words.",
  );
  return rec.done();
}
