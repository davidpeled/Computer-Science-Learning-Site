import type { VizMark } from "@cs/visualization";
import {
  AUTOMATON_BADGE_MAX,
  AUTOMATON_CELL_MAX,
  AUTOMATON_CHART_CELL_MAX,
  AUTOMATON_CHART_MAX,
  AUTOMATON_GROUP_LABEL_MAX,
  AUTOMATON_MAX_BEND,
  AUTOMATON_MAX_STATES,
  AUTOMATON_MAX_TRANSITIONS,
  AUTOMATON_STACK_MAX,
  AUTOMATON_STATE_LABEL_MAX,
  AUTOMATON_SYMBOL_LABEL_MAX,
  AUTOMATON_TAPE_MAX,
  AUTOMATON_X_MAX,
  AUTOMATON_X_MIN,
  AUTOMATON_Y_MAX,
  AUTOMATON_Y_MIN,
  automatonEdgeId,
} from "../visuals/automaton-layout";

/**
 * The frame type of the Automata field: a **state machine** (states as circles, transitions as labeled arrows)
 * above a **tape** (the input, one symbol per cell, with the reading head under the next symbol).
 *
 * Like a graph, the machine has a shape that never changes during a lesson (`AutomatonShape`: the states, where
 * they sit, and the transitions); a step only says which states and arrows are marked or hidden, the short notes
 * under states, the tape and the verdict. A construction (subset construction, Thompson's) shows its result
 * growing by hiding the parts that are not built yet.
 */
export interface AutomatonState {
  /** Letters, digits and underscores. */
  id: string;
  /** Drawn in the circle (at most 4 characters), such as "q0". */
  label: string;
  /** Where the state sits, in percent of the stage. */
  x: number;
  y: number;
  /** Drawn with a second ring. */
  accept?: boolean;
  /** Gets the short arrow in from the left. A machine has one; a picture of two machines side by side has two. */
  start?: boolean;
  /** Which side of the state its badge sits on, to keep it off the arrows. Below by default (above when a loop hangs below). */
  badge?: "above" | "below" | "left" | "right";
}

export interface AutomatonTransition {
  from: string;
  to: string;
  /** The symbols that take this arrow, as drawn: "a", "0, 1", "ε". One arrow per ordered pair of states. */
  label: string;
  /** See `AutomatonLayoutTransitionInput.bend`. */
  bend?: number;
  /** For a loop (from === to): the side it sits on. */
  loop?: "above" | "below" | "left" | "right";
}

export interface AutomatonShape {
  states: AutomatonState[];
  transitions: AutomatonTransition[];
}

/** A bracket under a run of tape cells, such as "x", "y" and "z" in the pumping lemma. Cells `from` to `to`, inclusive. */
export interface TapeGroup {
  from: number;
  to: number;
  label: string;
  mark?: VizMark;
}

export interface TapeFrame {
  /** Shown before the cells, such as "Input" or "Regex". */
  label?: string;
  /** One symbol per cell (at most 3 characters each). Empty for the empty string ε. */
  cells: string[];
  /** The next cell to read. `cells.length` means the whole input has been read. Leave out for no head. */
  head?: number;
  /** Marks per cell index. */
  marks?: Partial<Record<number, VizMark>>;
  groups?: TapeGroup[];
}

/**
 * The stack of a pushdown automaton, drawn as a column beside the machine with the top at the top.
 * `cells` lists it bottom first, so the last cell is the top. Empty for an empty stack.
 */
export interface StackFrame {
  /** Shown above the column. Defaults to "Stack". */
  label?: string;
  /** Bottom first (at most 8, each 1 to 3 characters). */
  cells: string[];
  /** Marks per cell index (0 is the bottom). */
  marks?: Partial<Record<number, VizMark>>;
}

/**
 * The CYK table: one cell for every substring of `word`, drawn as a pyramid over the word. Row `len` (1 to n)
 * holds the substrings of that length, by where they start; the whole word's cell is on top.
 */
export interface ChartFrame {
  /** Shown before the chart, such as "CYK table". */
  label?: string;
  /** The symbols under the chart (at most 8, each 1 to 3 characters). */
  word: string[];
  /**
   * `rows[len - 1][start]` is the text of the cell for the `len` symbols from `start` (at most 7 characters, such as
   * "S, T"); "" is a cell filled with no variable, drawn ∅, and null a cell not filled yet. Row `len` has
   * `word.length - len + 1` cells; leave out rows not started yet.
   */
  rows: (string | null)[][];
  /** Marks per cell, keyed `chartKey(len, start)`: "2:1" is the cell for the 2 symbols from position 1. */
  marks?: Partial<Record<string, VizMark>>;
}

/** The key of a chart cell in `ChartFrame.marks`. */
export function chartKey(len: number, start: number): string {
  return `${len}:${start}`;
}

/** The machine's answer, written in words: color alone never says accept or reject. */
export interface AutomatonResult {
  accepted: boolean;
  /** Defaults to "Accepted" or "Rejected". */
  text?: string;
}

export interface AutomatonFrame {
  /** Marks per state id. */
  marks: Partial<Record<string, VizMark>>;
  /** Marks per transition, keyed by `transitionKey(from, to)`. */
  edgeMarks: Partial<Record<string, VizMark>>;
  /** States and transitions (by key) not drawn in this step. A hidden state hides its arrows too. */
  hidden: string[];
  /** A few characters under a state, such as the set of NFA states it stands for. */
  badges: Partial<Record<string, string>>;
  tape?: TapeFrame;
  /** A pushdown automaton's stack. */
  stack?: StackFrame;
  /** A CYK table, drawn under the tape. */
  chart?: ChartFrame;
  result?: AutomatonResult;
}

export function automatonFrame(init: Partial<AutomatonFrame> = {}): AutomatonFrame {
  return { marks: {}, edgeMarks: {}, hidden: [], badges: {}, ...init };
}

/** The key of a transition in `edgeMarks` and `hidden`: "from>to". */
export const transitionKey = automatonEdgeId;

const ID = /^[A-Za-z0-9_]+$/;

/** Builds a machine and checks it the way the kit's validator does: known ids, room on the stage, short labels. */
export function defineAutomaton(states: AutomatonState[], transitions: AutomatonTransition[]): AutomatonShape {
  if (states.length > AUTOMATON_MAX_STATES) throw new Error(`A machine has room for ${AUTOMATON_MAX_STATES} states at most.`);
  if (transitions.length > AUTOMATON_MAX_TRANSITIONS) throw new Error(`A machine has room for ${AUTOMATON_MAX_TRANSITIONS} transitions at most.`);
  const ids = new Set<string>();
  for (const state of states) {
    if (!ID.test(state.id)) throw new Error(`State id "${state.id}" must be letters, digits and underscores.`);
    if (ids.has(state.id)) throw new Error(`Duplicate state id "${state.id}".`);
    ids.add(state.id);
    if (!state.label || state.label.length > AUTOMATON_STATE_LABEL_MAX) throw new Error(`State label "${state.label}" must be 1 to ${AUTOMATON_STATE_LABEL_MAX} characters.`);
    if (state.x < AUTOMATON_X_MIN || state.x > AUTOMATON_X_MAX || state.y < AUTOMATON_Y_MIN || state.y > AUTOMATON_Y_MAX) {
      throw new Error(`State "${state.id}" must sit at x ${AUTOMATON_X_MIN}–${AUTOMATON_X_MAX} and y ${AUTOMATON_Y_MIN}–${AUTOMATON_Y_MAX}.`);
    }
  }
  const keys = new Set<string>();
  for (const t of transitions) {
    if (!ids.has(t.from) || !ids.has(t.to)) throw new Error(`Transition ${t.from} → ${t.to} names an unknown state.`);
    const key = transitionKey(t.from, t.to);
    if (keys.has(key)) throw new Error(`Transition ${key} is listed twice: put every symbol on one arrow ("a, b").`);
    keys.add(key);
    if (!t.label || t.label.length > AUTOMATON_SYMBOL_LABEL_MAX) throw new Error(`Transition label "${t.label}" must be 1 to ${AUTOMATON_SYMBOL_LABEL_MAX} characters.`);
    if (t.bend !== undefined && Math.abs(t.bend) > AUTOMATON_MAX_BEND) throw new Error(`Bend must be between -${AUTOMATON_MAX_BEND} and ${AUTOMATON_MAX_BEND}.`);
  }
  return { states, transitions };
}

/** Checks that a frame names only states and transitions of the shape, and that its tape fits. Lessons call it from their tests. */
export function checkAutomatonFrame(shape: AutomatonShape, frame: AutomatonFrame): void {
  const states = new Set(shape.states.map((s) => s.id));
  const edges = new Set(shape.transitions.map((t) => transitionKey(t.from, t.to)));
  for (const id of Object.keys(frame.marks)) if (!states.has(id)) throw new Error(`Mark on unknown state "${id}".`);
  for (const id of Object.keys(frame.badges)) {
    if (!states.has(id)) throw new Error(`Badge on unknown state "${id}".`);
    const text = frame.badges[id]!;
    if (!text || text.length > AUTOMATON_BADGE_MAX) throw new Error(`Badge "${text}" must be 1 to ${AUTOMATON_BADGE_MAX} characters.`);
  }
  for (const id of Object.keys(frame.edgeMarks)) if (!edges.has(id)) throw new Error(`Mark on unknown transition "${id}".`);
  for (const id of frame.hidden) if (!states.has(id) && !edges.has(id)) throw new Error(`Hidden id "${id}" is not a state or transition.`);
  const tape = frame.tape;
  if (tape) {
    if (tape.cells.length > AUTOMATON_TAPE_MAX) throw new Error(`The tape has room for ${AUTOMATON_TAPE_MAX} cells at most.`);
    for (const cell of tape.cells) if (!cell || cell.length > AUTOMATON_CELL_MAX) throw new Error(`Tape cell "${cell}" must be 1 to ${AUTOMATON_CELL_MAX} characters.`);
    if (tape.head !== undefined && (tape.head < 0 || tape.head > tape.cells.length)) throw new Error(`Head ${tape.head} is off the tape.`);
    for (const key of Object.keys(tape.marks ?? {})) if (Number(key) < 0 || Number(key) >= tape.cells.length) throw new Error(`Mark on tape cell ${key}, which does not exist.`);
    for (const group of tape.groups ?? []) {
      if (group.from < 0 || group.to < group.from || group.to >= tape.cells.length) throw new Error(`Tape group "${group.label}" covers cells that do not exist.`);
      if (!group.label || group.label.length > AUTOMATON_GROUP_LABEL_MAX) throw new Error(`Tape group label "${group.label}" must be 1 to ${AUTOMATON_GROUP_LABEL_MAX} characters.`);
    }
  }
  const stack = frame.stack;
  if (stack) {
    if (stack.cells.length > AUTOMATON_STACK_MAX) throw new Error(`The stack has room for ${AUTOMATON_STACK_MAX} cells at most.`);
    for (const cell of stack.cells) if (!cell || cell.length > AUTOMATON_CELL_MAX) throw new Error(`Stack cell "${cell}" must be 1 to ${AUTOMATON_CELL_MAX} characters.`);
    for (const key of Object.keys(stack.marks ?? {})) if (Number(key) < 0 || Number(key) >= stack.cells.length) throw new Error(`Mark on stack cell ${key}, which does not exist.`);
  }
  const chart = frame.chart;
  if (chart) {
    const n = chart.word.length;
    if (n < 1 || n > AUTOMATON_CHART_MAX) throw new Error(`The chart's word must have 1 to ${AUTOMATON_CHART_MAX} symbols.`);
    for (const cell of chart.word) if (!cell || cell.length > AUTOMATON_CELL_MAX) throw new Error(`Chart symbol "${cell}" must be 1 to ${AUTOMATON_CELL_MAX} characters.`);
    if (chart.rows.length > n) throw new Error(`The chart has ${n} rows at most.`);
    chart.rows.forEach((row, index) => {
      if (row.length !== n - index) throw new Error(`Chart row ${index + 1} must have ${n - index} cells.`);
      for (const cell of row) if (cell !== null && cell.length > AUTOMATON_CHART_CELL_MAX) throw new Error(`Chart cell "${cell}" must be at most ${AUTOMATON_CHART_CELL_MAX} characters.`);
    });
    for (const key of Object.keys(chart.marks ?? {})) {
      const [len, start] = key.split(":").map(Number);
      if (!chart.rows[len! - 1] || chart.rows[len! - 1]![start!] === undefined) throw new Error(`Mark on chart cell "${key}", which does not exist.`);
    }
  }
}

/** The words for a chart cell: "∅" for a cell filled with nothing, "not filled" for one not reached yet. */
export function chartCellText(cell: string | null): string {
  return cell === null ? "not filled" : cell === "" ? "∅" : cell;
}

/** The words for a verdict. */
export function resultText(result: AutomatonResult): string {
  return result.text ?? (result.accepted ? "Accepted" : "Rejected");
}

/** A sentence for screen readers: the machine, then what the step shows. */
export function describeAutomaton(shape: AutomatonShape, frame: AutomatonFrame): string {
  const hidden = new Set(frame.hidden);
  const label = (id: string) => shape.states.find((s) => s.id === id)?.label ?? id;
  const states = shape.states.filter((s) => !hidden.has(s.id));
  const arrows = shape.transitions
    .filter((t) => !hidden.has(t.from) && !hidden.has(t.to) && !hidden.has(transitionKey(t.from, t.to)))
    .map((t) => `${label(t.from)} to ${label(t.to)} on ${t.label}`);
  const starts = states.filter((s) => s.start).map((s) => s.label);
  const accepting = states.filter((s) => s.accept).map((s) => s.label);
  const parts: string[] = [];
  if (states.length) {
    parts.push(`A machine with ${states.length} ${states.length === 1 ? "state" : "states"}.`);
    if (starts.length) parts.push(`Start: ${starts.join(", ")}.`);
    if (accepting.length) parts.push(`Accepting: ${accepting.join(", ")}.`);
    if (arrows.length) parts.push(`Transitions: ${arrows.join("; ")}.`);
    const active = Object.entries(frame.marks)
      .filter(([id, mark]) => mark && mark !== "dim" && !hidden.has(id))
      .map(([id]) => label(id));
    if (active.length) parts.push(`Highlighted: ${active.join(", ")}.`);
  }
  if (frame.tape) {
    const { cells, head } = frame.tape;
    parts.push(`${frame.tape.label ?? "Tape"}: ${cells.length ? cells.join(" ") : "empty"}.`);
    if (head !== undefined) parts.push(head >= cells.length ? "All of it has been read." : `Next to read: position ${head + 1}, ${cells[head]}.`);
    for (const group of frame.tape.groups ?? []) parts.push(`${group.label} is positions ${group.from + 1} to ${group.to + 1}.`);
  }
  if (frame.stack) {
    const { cells, label } = frame.stack;
    parts.push(`${label ?? "Stack"}, top first: ${cells.length ? [...cells].reverse().join(" ") : "empty"}.`);
  }
  if (frame.chart) {
    const { word, rows, label } = frame.chart;
    const filled = rows.flatMap((row, index) =>
      row.flatMap((cell, start) => (cell === null ? [] : [`${word.slice(start, start + index + 1).join("")}: ${chartCellText(cell)}`])),
    );
    parts.push(`${label ?? "Table"} for ${word.join(" ")}. ${filled.length ? filled.join("; ") : "Nothing filled yet"}.`);
  }
  if (frame.result) parts.push(`${resultText(frame.result)}.`);
  return parts.join(" ");
}

/**
 * The input tape after `read` symbols: the head under the next one, the symbol just read in `focus` and the
 * ones before it `dim`. `read` = 0 is the start, before anything is read.
 */
export function inputTape(cells: string[], read: number, label = "Input"): TapeFrame {
  const marks: Partial<Record<number, VizMark>> = {};
  for (let i = 0; i < read; i++) marks[i] = i === read - 1 ? "focus" : "dim";
  return { label, cells, head: read, marks };
}
