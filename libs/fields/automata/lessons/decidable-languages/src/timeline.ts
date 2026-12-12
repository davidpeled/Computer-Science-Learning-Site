import { createRecorder, diagramFrame, type DiagramFrame, type Timeline } from "@cs/visualization";
import {
  BLANK,
  initialConfig,
  lineOf,
  runTuring,
  stepTuring,
  symbols,
  turingMoveFrame,
  turingStartFrame,
  type AutomatonFrame,
  type TuringConfig,
  type TuringMachine,
} from "@cs/automata-shared";
import { DECIDE_SOURCE, DOVETAIL_SOURCE, SEARCH_SOURCE } from "./source";
import { DECIDER, NO_ONE, SEARCHER } from "./machines";

const search = (needle: string) => lineOf(SEARCH_SOURCE, needle);
const decide = (needle: string) => lineOf(DECIDE_SOURCE, needle);
const turns = (needle: string) => lineOf(DOVETAIL_SOURCE, needle);

export const LINES = {
  search: { start: search("let head = 0;"), read: search("const symbol"), accept: search('if (symbol === "1") return true;'), walk: search("head += 1;"), forever: search("while (true)") },
  decide: { start: decide("let head = 0;"), read: decide("const symbol"), accept: decide('if (symbol === "1") return true;'), reject: decide('if (symbol === "␣") return false;'), walk: decide("head += 1;") },
  dovetail: {
    start: [turns("const yes = start"), turns("const no = start")],
    yes: [turns("yes.step();"), turns("if (yes.accepted)")],
    no: [turns("no.step();"), turns("if (no.accepted)")],
    accepted: turns("if (no.accepted) return false;"),
    yesAccepted: turns("if (yes.accepted) return true;"),
  },
} as const;

/** How many moves the recognizer's run shows past the end of the input before the lesson stops watching. */
export const BLANK_MOVES = 3;

const cell = (head: number) => `cell ${head + 1}`;

/**
 * The recognizer on a string with no 1: it reads the input, walks off the end and keeps going.
 * Marks: focus = the current state and arrow, change = the cell just passed.
 */
export function recordSearcher(input: string): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const budget = input.length + BLANK_MOVES;
  const run = runTuring(SEARCHER, symbols(input), budget);
  rec.step(
    turingStartFrame(run.start),
    `The recognizer starts in q0 on ${input}. Its only rules: on a 1, accept; on a 0 or a blank, move right and stay in q0.`,
    LINES.search.start,
  );
  run.moves.forEach((move, index) => {
    const last = index === run.moves.length - 1;
    const pastInput = move.before.head >= input.length;
    const caption = pastInput
      ? `Cell ${move.before.head + 1} is a blank: the input is over, but q0 has a rule for blanks too, so it moves right again.`
      : `Cell ${move.before.head + 1} holds ${move.read}, not a 1. Move right and keep looking.`;
    rec.step(
      turingMoveFrame(SEARCHER, move, { running: last && run.outcome === "running" }),
      last && run.outcome === "running"
        ? `${caption} Every cell from here on is blank, so it will do this forever. It never says no: from outside, a long wait looks exactly like a yes that has not come yet.`
        : caption,
      pastInput ? [LINES.search.read, LINES.search.walk, LINES.search.forever] : [LINES.search.read, LINES.search.walk],
    );
  });
  return rec.done();
}

/** The decider on the same string: at the first blank it knows there is no 1, and rejects. */
export function recordDecider(input: string): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const run = runTuring(DECIDER, symbols(input));
  rec.step(
    turingStartFrame(run.start),
    `The decider starts in q0 on ${input}. Same rules for 0 and 1, but no rule for a blank, and a symbol with no rule means reject.`,
    LINES.decide.start,
  );
  for (const move of run.moves) {
    if (!move.rule) {
      rec.step(
        turingMoveFrame(DECIDER, move),
        `Cell ${move.before.head + 1} is a blank, so the whole input has been read and there was no 1. No rule for a blank: the machine goes to rej and stops with no.`,
        [LINES.decide.read, LINES.decide.reject],
      );
    } else if (move.rule.to === DECIDER.accept) {
      rec.step(turingMoveFrame(DECIDER, move), `Cell ${move.before.head + 1} holds a 1: accept.`, [LINES.decide.read, LINES.decide.accept]);
    } else {
      rec.step(turingMoveFrame(DECIDER, move), `Cell ${move.before.head + 1} holds ${move.read}. Move right.`, [LINES.decide.read, LINES.decide.walk]);
    }
  }
  return rec.done();
}

/* ─────────────────────────── Two recognizers make a decider ─────────────────────────── */

export interface DovetailRound {
  /** Where each recognizer is after its move this round (undefined once the other has accepted). */
  yes: TuringConfig;
  no?: TuringConfig;
}

/** Runs the two recognizers in turns, one move each, until one accepts. The real decider the diagram shows. */
export function dovetail(input: string, budget = 1000): { answer: boolean; rounds: DovetailRound[] } {
  let yes = initialConfig(SEARCHER, symbols(input));
  let no = initialConfig(NO_ONE, symbols(input));
  const rounds: DovetailRound[] = [];
  for (let round = 0; round < budget; round++) {
    yes = stepTuring(SEARCHER, yes)?.after ?? yes;
    if (yes.state === SEARCHER.accept) {
      rounds.push({ yes });
      return { answer: true, rounds };
    }
    no = stepTuring(NO_ONE, no)?.after ?? no;
    rounds.push({ yes, no });
    if (no.state === NO_ONE.accept) return { answer: false, rounds };
  }
  throw new Error(`Neither recognizer accepted ${input} within ${budget} moves: one of them is wrong.`);
}

const status = (tm: TuringMachine, config: TuringConfig) =>
  config.state === tm.accept ? "accepted" : `${config.state}, ${config.tape[config.head] === BLANK ? "on a blank" : cell(config.head)}`;

/**
 * The dovetailing decider as a diagram: decide runs one move of each recognizer in turn and asks whether it
 * accepted. Marks: accent = the decider, focus = the recognizer moving now, settled = the one that accepted,
 * dim = the one that may never stop.
 */
export function recordDovetail(input: string): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const { answer, rounds } = dovetail(input);
  const nodes = (yes: string, no: string) => [
    { id: "w", label: "input", kind: "client" as const, x: 10, y: 50, members: [`w = ${input}`] },
    { id: "decide", label: "decide", kind: "class" as const, x: 38, y: 50, members: ["decide(w)"] },
    { id: "yes", label: "recognizeL", kind: "interface" as const, x: 76, y: 18, members: ["accepts: has a 1", yes] },
    { id: "no", label: "recognizeNotL", kind: "interface" as const, x: 76, y: 82, members: ["accepts: no 1", no] },
  ];
  const edges = [
    { id: "w-decide", from: "w", to: "decide", kind: "uses" as const, label: "w" },
    { id: "decide-yes", from: "decide", to: "yes", kind: "uses" as const, label: "one move" },
    { id: "decide-no", from: "decide", to: "no", kind: "uses" as const, label: "one move" },
  ];
  const frame = (yes: string, no: string): DiagramFrame => diagramFrame(nodes(yes, no), edges);

  let f = frame("not started", "not started");
  f.marks = { yes: "accent", no: "accent" };
  f.hidden = ["w", "decide"];
  rec.step(
    f,
    `Suppose L has a recognizer (here: "contains a 1") and so does everything outside L ("no 1"). Each says yes to its own strings, but may run forever on the others.`,
  );

  f = frame("q0, cell 1", "p0, cell 1");
  f.marks = { decide: "accent", w: "focus", "w-decide": "focus" };
  f.message = { edge: "w-decide", label: input };
  rec.step(
    f,
    `decide gets w = ${input}. Running one recognizer to the end could take forever, so it never waits on either one: it runs them in turns, one move at a time.`,
    LINES.dovetail.start,
  );

  let yesText = "q0, cell 1";
  let noText = "p0, cell 1";
  rounds.forEach((round, index) => {
    yesText = status(SEARCHER, round.yes);
    f = frame(yesText, noText);
    f.marks = { decide: "accent", yes: round.yes.state === SEARCHER.accept ? "settled" : "focus", "decide-yes": "focus" };
    f.message = { edge: "decide-yes", label: `move ${index + 1}` };
    const yesAccepted = round.yes.state === SEARCHER.accept;
    rec.step(
      f,
      yesAccepted
        ? `Move ${index + 1} of recognizeL: it read a 1 and accepted. decide returns true without waiting on the other one.`
        : `Move ${index + 1} of recognizeL: it is in ${round.yes.state} and has not accepted. Hand the turn to the other one.`,
      yesAccepted ? LINES.dovetail.yesAccepted : LINES.dovetail.yes,
    );
    if (!round.no) return;
    noText = status(NO_ONE, round.no);
    f = frame(yesText, noText);
    const noAccepted = round.no.state === NO_ONE.accept;
    f.marks = { decide: "accent", no: noAccepted ? "settled" : "focus", "decide-no": "focus" };
    f.message = { edge: "decide-no", label: noAccepted ? "accepted" : `move ${index + 1}`, reverse: noAccepted };
    rec.step(
      f,
      noAccepted
        ? `Move ${index + 1} of recognizeNotL: it reached the blank after the input without seeing a 1, and accepted. So w is not in L: decide returns false.`
        : `Move ${index + 1} of recognizeNotL: it is in ${round.no.state} and has not accepted either. Next round.`,
      noAccepted ? LINES.dovetail.accepted : LINES.dovetail.no,
    );
  });

  f = frame(yesText, noText);
  f.marks = answer
    ? { decide: "settled", yes: "settled", no: "dim", "decide-yes": "settled" }
    : { decide: "settled", no: "settled", yes: "dim", "decide-no": "settled" };
  rec.step(
    f,
    `Every w is either in L or not, so one of the two always accepts after some finite number of moves, and decide always stops. recognizeL ${answer ? "accepted" : "would have run forever here"}; it did not matter. Recognizable plus co-recognizable is decidable.`,
  );
  return rec.done();
}
