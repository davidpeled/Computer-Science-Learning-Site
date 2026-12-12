import { createRecorder, type Timeline } from "@cs/visualization";
import {
  BLANK,
  describeTuringMove,
  lineOf,
  runTuring,
  symbols,
  tapeContents,
  finalConfig,
  turingMoveFrame,
  turingStartFrame,
  type AutomatonFrame,
  type TuringMachine,
} from "@cs/automata-shared";
import { SOURCE } from "./source";
import { ZERO_ONE, ZERO_ONE_PURPOSE } from "./machines";

const at = (needle: string) => lineOf(SOURCE, needle);
export const LINES = {
  start: [at("const tape = [...input];"), at("let head = 0;"), at("let state = tm.start;")],
  move: [at("const symbol = tape[head] ?? BLANK;"), at("const rule = tm.delta[state][symbol];"), at("tape[head] = write;"), at("head += move"), at("state = next;")],
  reject: [at("if (!rule) {"), at("state = tm.reject;")],
  end: at("return state === tm.accept;"),
} as const;

/** How many moves the simulator runs before it stops waiting: a machine may never stop. */
export const SIMULATOR_BUDGET = 120;

/**
 * The 0ⁿ1ⁿ machine on `input`, one move a step, with what the new state is for.
 *
 * Marks: focus = the current state and the arrow just taken; change = the cell just written (and the reject
 * state when it rejects); settled = the accept state when it accepts.
 */
export function recordZeroOne(input: string): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const run = runTuring(ZERO_ONE, symbols(input));
  rec.step(
    turingStartFrame(run.start),
    `Start in q0 with the head on the first cell of ${input || "an empty tape"}. Every cell after the input holds a blank (${BLANK}). The plan: ${ZERO_ONE_PURPOSE.q0}, then match it with a 1.`,
    LINES.start,
  );
  for (const move of run.moves) {
    const purpose = ZERO_ONE_PURPOSE[move.after.state];
    const why = purpose && move.after.state !== move.before.state ? ` Now ${purpose}.` : "";
    rec.step(turingMoveFrame(ZERO_ONE, move), describeTuringMove(ZERO_ONE, move) + why, move.rule ? LINES.move : LINES.reject);
  }
  const verdict =
    run.outcome === "accept"
      ? `Every 0 was matched by a 1 and nothing is left over, so ${input} is in 0ⁿ1ⁿ: accepted. Unlike a DFA, the machine went back and forth over its input and wrote on it.`
      : `${input} is not in 0ⁿ1ⁿ: rejected.`;
  rec.step(turingMoveFrame(ZERO_ONE, run.moves.at(-1)!), verdict, LINES.end);
  return rec.done();
}

/**
 * Any machine on any input, for the simulator: one move a step, cut off after `budget` moves.
 * `explain` adds a sentence about the result to the last step.
 */
export function recordSimulation(tm: TuringMachine, input: string, budget = SIMULATOR_BUDGET): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const run = runTuring(tm, symbols(input), budget);
  rec.step(
    turingStartFrame(run.start),
    `Start in ${tm.start} with the head on the first cell of ${input ? input : "an empty tape"}.`,
    LINES.start,
  );
  run.moves.forEach((move, index) => {
    const last = index === run.moves.length - 1;
    const running = last && run.outcome === "running";
    let caption = describeTuringMove(tm, move);
    if (last && run.outcome !== "running") caption += ` It took ${run.moves.length} ${run.moves.length === 1 ? "move" : "moves"}. The tape holds ${tapeContents(finalConfig(run)) || "only blanks"}.`;
    if (running) caption += ` That is ${budget} moves and it has not stopped. The simulator stops waiting here, but the machine would go on: watching it can never tell you it will not stop later.`;
    rec.step(turingMoveFrame(tm, move, { running }), caption, move.rule ? LINES.move : LINES.reject);
  });
  return rec.done();
}
