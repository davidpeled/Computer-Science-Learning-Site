import type { VizMark } from "@cs/visualization";
import { AUTOMATON_TAPE_MAX } from "../visuals/automaton-layout";
import { automatonFrame, transitionKey, type AutomatonFrame, type AutomatonResult, type TapeFrame } from "./automaton-frame";
import type { MachineArrow } from "./machines";

/**
 * Plain Turing machines, as data, and a run that records every configuration. Lessons draw the machine with an
 * `AutomatonShape` (one arrow per pair of states, labeled with its rules) and the tape with the head under the
 * cell it is on. `arrowsOfTuring` turns a machine into the arrows its drawing must have, so a test can check the
 * picture is the machine that runs.
 */

/** The blank symbol: every cell of the tape that was never written holds it. */
export const BLANK = "␣";

export type TuringMove = "L" | "R";

export interface TuringRule {
  /** The symbol written over the one read. */
  write: string;
  move: TuringMove;
  to: string;
}

export interface TuringMachine {
  states: string[];
  /** The input alphabet: what the reader may type. */
  alphabet: string[];
  start: string;
  accept: string;
  reject: string;
  /**
   * delta[state][symbol] = what to write, where to move, which state is next. A missing entry sends the machine
   * to the reject state (the usual convention: arrows into the reject state are not drawn).
   */
  delta: Record<string, Record<string, TuringRule>>;
}

/** Where a run is: the state, the tape (the cells it has seen, left to right) and the head's cell in it. */
export interface TuringConfig {
  state: string;
  tape: string[];
  head: number;
}

/** One move of a run: the configuration before it, the symbol read and the rule taken (none means "no rule: reject"). */
export interface TuringMoveRecord {
  before: TuringConfig;
  read: string;
  rule?: TuringRule;
  after: TuringConfig;
}

export type TuringOutcome = "accept" | "reject" | "running";

export interface TuringRun {
  /** The configuration before the first move. */
  start: TuringConfig;
  moves: TuringMoveRecord[];
  /** "running" when the step budget ran out before the machine stopped. */
  outcome: TuringOutcome;
}

/** The tape a run starts with: the input, or one blank for the empty string. The head is on the first cell. */
export function initialConfig(tm: TuringMachine, input: string[]): TuringConfig {
  return { state: tm.start, tape: input.length ? [...input] : [BLANK], head: 0 };
}

/** One move from `config`, or undefined when the machine has stopped. Moving off either end adds a blank cell there. */
export function stepTuring(tm: TuringMachine, config: TuringConfig): TuringMoveRecord | undefined {
  if (config.state === tm.accept || config.state === tm.reject) return undefined;
  const read = config.tape[config.head] ?? BLANK;
  const rule = tm.delta[config.state]?.[read];
  if (!rule) return { before: config, read, after: { ...config, tape: [...config.tape], state: tm.reject } };
  const tape = [...config.tape];
  tape[config.head] = rule.write;
  let head = config.head + (rule.move === "R" ? 1 : -1);
  if (head < 0) {
    tape.unshift(BLANK);
    head = 0;
  }
  if (head >= tape.length) tape.push(BLANK);
  return { before: config, read, rule, after: { state: rule.to, tape, head } };
}

/** Runs a Turing machine for at most `budget` moves. */
export function runTuring(tm: TuringMachine, input: string[], budget = 1000): TuringRun {
  const start = initialConfig(tm, input);
  const moves: TuringMoveRecord[] = [];
  let config = start;
  while (moves.length < budget) {
    const move = stepTuring(tm, config);
    if (!move) break;
    moves.push(move);
    config = move.after;
  }
  const outcome: TuringOutcome = config.state === tm.accept ? "accept" : config.state === tm.reject ? "reject" : "running";
  return { start, moves, outcome };
}

/** The last configuration of a run. */
export function finalConfig(run: TuringRun): TuringConfig {
  return run.moves.at(-1)?.after ?? run.start;
}

/** What is left on the tape, without the blanks at either end: a machine that computes a function leaves its answer there. */
export function tapeContents(config: TuringConfig): string {
  return config.tape.join("").replace(new RegExp(`^${BLANK}+|${BLANK}+$`, "g"), "");
}

/** How a group of rules on one arrow is written: "0→x,R" for one that writes, "0,y→R" for rules that leave the symbol alone. */
export function ruleLabel(rules: { read: string; rule: TuringRule }[]): string {
  const keep = rules.every(({ read, rule }) => rule.write === read);
  const moves = new Set(rules.map(({ rule }) => rule.move));
  const writes = new Set(rules.map(({ rule }) => rule.write));
  const reads = rules.map(({ read }) => read).join(",");
  if (moves.size !== 1) throw new Error(`Rules ${reads} share an arrow but move different ways: give them different states.`);
  const move = rules[0]!.rule.move;
  if (keep) return `${reads}→${move}`;
  if (writes.size !== 1) throw new Error(`Rules ${reads} share an arrow but write different symbols: give them different states.`);
  return `${reads}→${rules[0]!.rule.write},${move}`;
}

/** The arrows a drawing of the machine has: one per pair of states, its rules in the order of `symbolOrder`. Missing rules (to reject) are not drawn. */
export function arrowsOfTuring(tm: TuringMachine, symbolOrder: string[]): MachineArrow[] {
  const groups = new Map<string, { from: string; to: string; rules: { read: string; rule: TuringRule }[] }>();
  for (const from of tm.states) {
    for (const read of symbolOrder) {
      const rule = tm.delta[from]?.[read];
      if (!rule) continue;
      const key = `${from}>${rule.to}`;
      const group = groups.get(key) ?? { from, to: rule.to, rules: [] };
      group.rules.push({ read, rule });
      groups.set(key, group);
    }
  }
  for (const [state, row] of Object.entries(tm.delta)) {
    for (const read of Object.keys(row)) {
      if (!symbolOrder.includes(read)) throw new Error(`Symbol "${read}" (in state ${state}) is not in the symbol order.`);
    }
  }
  return [...groups.values()].map(({ from, to, rules }) => ({ from, to, label: ruleLabel(rules) }));
}

/**
 * The tape of a configuration as a frame: the head under its cell, the cell just written marked `change`. A tape
 * longer than the stage has room for shows the stretch around the head.
 */
export function turingTape(config: TuringConfig, options: { label?: string; written?: number; marks?: Partial<Record<number, VizMark>> } = {}): TapeFrame {
  const { tape, head } = config;
  const from = tape.length <= AUTOMATON_TAPE_MAX ? 0 : Math.min(Math.max(0, head - AUTOMATON_TAPE_MAX + 3), tape.length - AUTOMATON_TAPE_MAX);
  const cells = tape.slice(from, from + AUTOMATON_TAPE_MAX);
  const marks: Partial<Record<number, VizMark>> = {};
  for (const [index, mark] of Object.entries(options.marks ?? {})) {
    const at = Number(index) - from;
    if (at >= 0 && at < cells.length && mark) marks[at] = mark;
  }
  if (options.written !== undefined && options.written - from >= 0 && options.written - from < cells.length) marks[options.written - from] = "change";
  return { label: options.label ?? "Tape", cells, head: head - from, marks };
}

/** The cell index (in the `after` tape) that a move changed (none when it wrote back the symbol it read): it shifts by one when the move added a cell on the left. */
export function writtenCell(move: TuringMoveRecord): number | undefined {
  if (!move.rule || move.rule.write === move.read) return undefined;
  return move.before.head + (move.rule.move === "L" && move.before.head === 0 ? 1 : 0);
}

/** The verdict of a stopped (or still running) machine, in words. */
export function turingResult(tm: TuringMachine, config: TuringConfig, running = false): AutomatonResult | undefined {
  if (config.state === tm.accept) return { accepted: true };
  if (config.state === tm.reject) return { accepted: false };
  return running ? { accepted: false, text: "Still running" } : undefined;
}

/** The frame before the first move: the start state in `focus`, the head on the first cell. */
export function turingStartFrame(config: TuringConfig, label?: string): AutomatonFrame {
  return automatonFrame({ marks: { [config.state]: "focus" }, tape: turingTape(config, { label }) });
}

/**
 * The frame after a move: the new state and the arrow taken in `focus` (`settled` for the accept state, `change`
 * for the reject state), the cell just changed in `change`, and the verdict once the machine stops.
 * `running` adds "Still running" when the run is cut off here.
 */
export function turingMoveFrame(tm: TuringMachine, move: TuringMoveRecord, options: { label?: string; running?: boolean } = {}): AutomatonFrame {
  const state = move.after.state;
  const mark: VizMark = state === tm.accept ? "settled" : state === tm.reject ? "change" : "focus";
  return automatonFrame({
    marks: { [state]: mark },
    edgeMarks: move.rule ? { [transitionKey(move.before.state, state)]: "focus" } : {},
    tape: turingTape(move.after, { label: options.label, written: writtenCell(move) }),
    result: turingResult(tm, move.after, options.running),
  });
}

const DIRECTION: Record<TuringMove, string> = { L: "left", R: "right" };

/** A plain sentence for one move: "In q1, read 0: write x, move right, go to q2." */
export function describeTuringMove(tm: TuringMachine, move: TuringMoveRecord): string {
  const { before, read, rule } = move;
  const symbol = read === BLANK ? "a blank" : read;
  if (!rule) return `In ${before.state}, read ${symbol}. There is no rule for that, so the machine goes to ${tm.reject} and rejects.`;
  const write = rule.write === read ? "leave it" : `write ${rule.write === BLANK ? "a blank" : rule.write}`;
  const next = rule.to === before.state ? `stay in ${rule.to}` : `go to ${rule.to}`;
  const end = rule.to === tm.accept ? " That is the accept state: the machine stops and accepts." : rule.to === tm.reject ? " That is the reject state: the machine stops and rejects." : "";
  return `In ${before.state}, read ${symbol}: ${write}, move ${DIRECTION[rule.move]}, ${next}.${end}`;
}
