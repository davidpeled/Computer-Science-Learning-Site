import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { automatonFrame, inputTape, lineOf, runDfa, symbols, transitionKey, type AutomatonFrame } from "@cs/automata-shared";
import { CHECK_SHAPE, ENDS, EVEN, MONITOR, pairId, SHAPE, WORKER, workerId } from "./machines";
import { findViolation, key, product, type Accepts, type Pair } from "./product";
import { CHECK_SOURCE, PRODUCT_SOURCE } from "./source";

export const both: Accepts = (a, b) => a && b;

const PAIRS = ["EN", "EY", "ON", "OY"];
/** What a pair remembers, in words. */
const MEANING: Record<string, string> = {
  EN: "an even number of a's, last symbol not b",
  EY: "an even number of a's, last symbol b",
  ON: "an odd number of a's, last symbol not b",
  OY: "an odd number of a's, last symbol b",
};

const at = (needle: string) => lineOf(PRODUCT_SOURCE, needle);
export const PRODUCT_LINES = {
  start: [at("const start ="), at("const pairs = [start]")],
  next: at("// both move"),
  isNew: [at("pairs.push(next)"), at("todo.push(next)")],
  arrow: at("[symbol] = key(next)"),
  done: at("todo.shift()"),
  accept: at("const accept ="),
} as const;

const check = (needle: string) => lineOf(CHECK_SOURCE, needle);
export const CHECK_LINES = {
  start: check("const todo ="),
  move: check("const next ="),
  isNew: [check("seen.add("), check("todo.push(next)")],
  seen: check("continue;"),
  bad: check("return run;"),
} as const;

/* ─────────────────────────── Building the product ──────────────────── */

/**
 * The product of "an even number of a's" and "ends in b", pair by pair. Every step is an event of `product`.
 *
 * Marks: focus = the pair being worked on, its two halves, and the arrows they take; change = what this step
 * adds; settled = pairs that are finished.
 */
export function recordProduct(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const shown = new Set<string>();
  const done = new Set<string>();
  const arrows = SHAPE.transitions.filter((t) => PAIRS.includes(t.from)).map((t) => transitionKey(t.from, t.to));
  const hidden = () => [...PAIRS, ...arrows].filter((id) => !shown.has(id));
  const finished = (): Record<string, VizMark> => Object.fromEntries([...done].map((id) => [id, "settled"]));
  const halves = ([p, q]: Pair): Record<string, VizMark> => ({ [p]: "focus", [q]: "focus" });

  rec.step(
    automatonFrame({ hidden: hidden() }),
    "Above, a machine for an even number of a's: E is even, O is odd. Below, one for strings that end in b: Y is yes, N is not. We want one machine that accepts a string when both do. It will remember where both of them are.",
  );

  product(EVEN, ENDS, both, (event) => {
    if (event.kind === "start") {
      const id = key(event.pair);
      shown.add(id);
      rec.step(
        automatonFrame({ marks: { ...halves(event.pair), [id]: "change" }, hidden: hidden() }),
        `Before reading anything the first machine is in ${event.pair[0]} and the second in ${event.pair[1]}. So the new machine starts in the pair ${id}: ${MEANING[id]}.`,
        PRODUCT_LINES.start,
      );
      return;
    }
    if (event.kind === "done") {
      done.add(key(event.pair));
      return;
    }
    const [from, to] = [key(event.from), key(event.to)];
    const arrow = transitionKey(from, to);
    shown.add(arrow);
    if (event.isNew) shown.add(to);
    const moves = [transitionKey(event.from[0], event.to[0]), transitionKey(event.from[1], event.to[1])];
    rec.step(
      automatonFrame({
        marks: { ...finished(), ...halves(event.from), ...(event.isNew && { [to]: "change" }), [from]: "focus" },
        edgeMarks: { ...Object.fromEntries(moves.map((id) => [id, "focus"])), [arrow]: "change" },
        hidden: hidden(),
      }),
      `From ${from} on ${event.symbol}: the first machine goes ${event.from[0]} to ${event.to[0]}, the second ${event.from[1]} to ${event.to[1]}. Together that is ${to}${event.isNew ? `, a pair we have not seen: ${MEANING[to]}.` : ", which we already have."}`,
      event.isNew ? [PRODUCT_LINES.next, ...PRODUCT_LINES.isNew, PRODUCT_LINES.arrow] : [PRODUCT_LINES.next, PRODUCT_LINES.arrow],
    );
  });

  rec.step(
    automatonFrame({ marks: { ...finished(), E: "accent", Y: "accent", EY: "accent" } }),
    "No pairs are left to do. For “both”, a pair accepts when each half does: E accepts and Y accepts, so EY is the one accepting state. The new machine accepts the strings with an even number of a's that end in b.",
    PRODUCT_LINES.accept,
  );
  return rec.done();
}

/** All three machines reading the same input: the pair always names the states the other two are in. */
export function recordRun(input: string): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const cells = symbols(input);
  const joint = product(EVEN, ENDS, both);
  const [first, second, pairs] = [EVEN, ENDS, joint].map((machine) => runDfa(machine, cells)) as [ReturnType<typeof runDfa>, ReturnType<typeof runDfa>, ReturnType<typeof runDfa>];
  const marks = (i: number): Record<string, VizMark> => ({ [first.path[i]!]: "focus", [second.path[i]!]: "focus", [pairs.path[i]!]: "change" });

  rec.step(automatonFrame({ marks: marks(0), tape: inputTape(cells, 0) }), `All three machines read ${input}, starting from their start states.`);
  cells.forEach((symbol, i) => {
    const now = i + 1;
    const taken = [first, second, pairs].map((run) => [transitionKey(run.path[i]!, run.path[now]!), "focus"] as [string, VizMark]);
    rec.step(
      automatonFrame({ marks: marks(now), edgeMarks: Object.fromEntries(taken), tape: inputTape(cells, now) }),
      `Read ${symbol}. The first machine is in ${first.path[now]}, the second in ${second.path[now]}, and the pair machine in ${pairs.path[now]}.${i === 0 ? " One arrow did the work of two." : ""}`,
    );
  });
  const yes = pairs.accepted;
  rec.step(
    automatonFrame({
      marks: Object.fromEntries([first, second, pairs].filter((run) => run.accepted).map((run) => [run.path.at(-1)!, "settled"])),
      tape: inputTape(cells, cells.length),
      result: { accepted: yes },
    }),
    `The first machine ${first.accepted ? "accepts" : "rejects"}, the second ${second.accepted ? "accepts" : "rejects"}, so the pair machine ${yes ? "accepts" : "rejects"}.`,
  );
  return rec.done();
}

/* ───────────────────────────── Finding a bug ───────────────────────── */

const EVENT_NAME: Record<string, string> = { l: "lock", u: "unlock" };

/**
 * The buggy worker and the monitor, run together until the monitor reaches its bad state.
 *
 * Marks: focus = the pair being looked at, and its halves; change = what this step adds, and the broken rule;
 * settled = pairs already looked at.
 */
export function recordCheck(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const pairIds = CHECK_SHAPE.states.filter((s) => s.id.startsWith("p")).map((s) => s.id);
  const arrows = CHECK_SHAPE.transitions.filter((t) => pairIds.includes(t.from)).map((t) => transitionKey(t.from, t.to));
  const shown = new Set<string>();
  const looked = new Set<string>();
  const hidden = () => [...pairIds, ...arrows].filter((id) => !shown.has(id));
  const finished = (): Record<string, VizMark> => Object.fromEntries([...looked].map((id) => [id, "settled"]));
  const halves = ([s, m]: Pair, mark: VizMark): Record<string, VizMark> => ({ [workerId(s)]: mark, [m]: mark });

  rec.step(
    automatonFrame({ hidden: hidden() }),
    "Above, a worker: it locks a file (l), works, and unlocks it (u). After a timeout in state 1 it retries. Below, a monitor for the rule “never lock twice in a row”: F is free, H is held, and X means the rule is broken.",
  );
  const start: Pair = [WORKER.start, MONITOR.start];
  shown.add(pairId(key(start)));
  rec.step(
    automatonFrame({ marks: { ...halves(start, "focus"), [pairId(key(start))]: "change" }, hidden: hidden() }),
    "Run them together. The question “can the worker break the rule?” becomes “can we reach a pair with X in it?”, and that is a search. Start with the worker idle and the file free.",
    CHECK_LINES.start,
  );

  findViolation(WORKER, MONITOR, (event) => {
    if (event.kind === "look") {
      const id = pairId(key(event.pair));
      if (!event.bad) {
        looked.add(id);
        return;
      }
      const path = event.run.reduce<string[]>((ids, symbol) => [...ids, step(ids.at(-1)!, symbol)], [pairId(key(start))]);
      rec.step(
        automatonFrame({
          marks: { ...Object.fromEntries(path.map((state) => [state, "change"])), ...halves(event.pair, "change") },
          edgeMarks: Object.fromEntries(path.slice(1).map((state, i) => [transitionKey(path[i]!, state), "change"])),
          hidden: hidden(),
          tape: { label: "Run", cells: event.run, marks: Object.fromEntries(event.run.map((_, i) => [i, "change"])) },
          result: { accepted: false, text: "Rule broken" },
        }),
        `${key(event.pair)} contains X, so the rule can be broken. The path that led here is the bug report: ${event.run.map((symbol) => EVENT_NAME[symbol]).join(", then ")}. The retry locks a file that the worker already holds.`,
        CHECK_LINES.bad,
      );
      return;
    }
    const [from, to] = [pairId(key(event.from)), pairId(key(event.to))];
    const arrow = transitionKey(from, to);
    shown.add(arrow).add(to);
    rec.step(
      automatonFrame({
        marks: { ...finished(), ...halves(event.from, "focus"), ...(event.isNew && { [to]: "change" }), [from]: "focus" },
        edgeMarks: { [transitionKey(workerId(event.from[0]), workerId(event.to[0]))]: "focus", [transitionKey(event.from[1], event.to[1])]: "focus", [arrow]: "change" },
        hidden: hidden(),
        tape: { label: "Run", cells: event.run },
      }),
      `In ${key(event.from)} the worker can ${EVENT_NAME[event.event]}. It moves to ${event.to[0]}, and the monitor sees it and moves to ${event.to[1]}: ${key(event.to)}${event.isNew ? " is new, so look at it later." : ", where we have already been."}`,
      event.isNew ? [CHECK_LINES.move, ...CHECK_LINES.isNew] : [CHECK_LINES.move, CHECK_LINES.seen],
    );
  });
  return rec.done();
}

/** The pair (by its id in the picture) after one event. */
function step(id: string, symbol: string): string {
  const [s, m] = [id[1]!, id[2]!];
  return pairId(key([WORKER.delta[s]![symbol]!, MONITOR.delta[m]![symbol]!]));
}
