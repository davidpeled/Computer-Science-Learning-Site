import { automatonFrame, createRecorder, defineTrace, emptyTable, traceCellKey, type AutomatonFrame, type AutomatonShape, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { arrowsAlong, drawSystem, explore, lineOf, statesAlong, type StateSpot } from "@cs/formal-verification-shared";
import { LOCKED_SOURCE, UNSAFE_SOURCE } from "./source";
import { everyOrder, isOver, LOCKED, twoVisits, UNSAFE, type VisitState } from "./visits";

export const UNSAFE_LINES = {
  start: lineOf(UNSAFE_SOURCE, "Promise.all"),
  read: lineOf(UNSAFE_SOURCE, "db.get"),
  write: lineOf(UNSAFE_SOURCE, "db.set"),
} as const;

export const LOCKED_LINES = {
  lock: lineOf(LOCKED_SOURCE, "acquire"),
  read: lineOf(LOCKED_SOURCE, "db.get"),
  write: [lineOf(LOCKED_SOURCE, "db.set"), lineOf(LOCKED_SOURCE, "release")],
} as const;

/* ───────────────────────── Two orders, side by side ────────────────── */

export const ORDER_TABLE = defineTrace({
  table: {
    label: "Turn by turn",
    corner: "Turn",
    columns: ["1", "2", "3", "4"].map((label) => ({ id: `t${label}`, label })),
    rows: [
      { id: "a", label: "Request A" },
      { id: "b", label: "Request B" },
      { id: "visits", label: "visits" },
    ],
  },
});

/**
 * One order in which nothing goes wrong, then one that loses a visit. Each cell is one turn.
 *
 * Marks: focus = the request whose turn it is; change = a write; settled = a right total.
 */
export function recordOrders(good = "AABB", bad = "ABAB"): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const system = twoVisits(UNSAFE);
  rec.step(
    { table: { values: emptyTable(ORDER_TABLE) } },
    "Two visitors open the page at the same time, so two requests run this function. visits starts at 0 and should end at 2. Each request reads, waits for the database, then writes.",
    UNSAFE_LINES.start,
  );
  for (const order of [good, bad]) {
    const values = emptyTable(ORDER_TABLE);
    let state = system.start;
    [...order].forEach((who, turn) => {
      const me = who === "A" ? "a" : "b";
      const writes = state[me].done === 1;
      const before = state;
      state = system.moves(state).find((move) => move.label === who)!.to;
      values[me === "a" ? 0 : 1]![turn] = writes ? `writes ${state.visits}` : `reads ${state[me].seen}`;
      values[2]![turn] = String(state.visits);
      const other = me === "a" ? "b" : "a";
      const stale = !writes && before[other].done === 1;
      const lost = writes && state.visits === before.visits;
      const restart = turn === 0 && order === bad ? "Now the same code in another order. " : "";
      const says = writes
        ? lost
          ? `${who} writes ${before[me].seen} + 1, which is ${state.visits} again. It never saw the other request's visit, and now that visit is gone.`
          : `${who} adds 1 to what it read and writes ${state.visits}.`
        : stale
          ? `It is the other request's turn before A has written. ${who} also reads ${state[me].seen}.`
          : `${who} reads visits and gets ${state[me].seen}.`;
      rec.step(
        {
          action: { text: `${who} ${writes ? "writes" : "reads"}`, mark: writes ? "change" : "focus" },
          table: {
            values,
            cellMarks: { [traceCellKey(me, `t${turn + 1}`)]: writes ? "change" : "focus", ...(writes && { [traceCellKey("visits", `t${turn + 1}`)]: "change" }) } as Record<string, VizMark>,
          },
        },
        restart + says,
        writes ? UNSAFE_LINES.write : UNSAFE_LINES.read,
      );
    });
    const right = state.visits === 2;
    rec.step(
      { table: { values, cellMarks: { [traceCellKey("visits", "t4")]: right ? "settled" : "change" } }, verdict: { holds: right, text: `${state.visits} ${state.visits === 1 ? "visit" : "visits"} counted, 2 expected` } },
      right
        ? "In the order A, A, B, B the total is right. This is the order you get when you try it on your own machine, one click after another."
        : "In the order A, B, A, B one visit is lost. No line of the code is wrong on its own. What is wrong is that the other request may run between them.",
    );
  }
  return rec.done();
}

/* ─────────────────────────── Every order at once ───────────────────── */

const unsafe = explore(twoVisits(UNSAFE));
const locked = explore(twoVisits(LOCKED));

const spot = (visits: number, x: number, y: number, badge: StateSpot["badge"] = "below"): StateSpot => ({ label: String(visits), x, y, badge });

/** Every state two requests without a lock can reach. A state shows the value of visits; its badge says what each request holds. */
export const UNSAFE_PICTURE: AutomatonShape = drawSystem(unsafe.edges, "v0_0_0", {
  v0_0_0: spot(0, 11, 50),
  v0_1r0_0: spot(0, 27, 32, "above"),
  v0_0_1r0: spot(0, 27, 68),
  v1_2_0: spot(1, 44, 15, "left"),
  v0_1r0_1r0: spot(0, 44, 50),
  v1_0_2: spot(1, 44, 85, "left"),
  v1_2_1r1: spot(1, 63, 15, "right"),
  v1_2_1r0: spot(1, 60, 38, "above"),
  v1_1r0_2: spot(1, 60, 62),
  v1_1r1_2: spot(1, 63, 85, "right"),
  v1_2_2: { ...spot(1, 77, 50), accept: true },
  v2_2_2: { ...spot(2, 94, 50), accept: true },
});

/** Every state two requests with a lock can reach: two lanes, because nobody gets in between. */
export const LOCKED_PICTURE: AutomatonShape = drawSystem(locked.edges, "v0_0_0", {
  v0_0_0: spot(0, 10, 50),
  v0_1_0: spot(0, 22, 24, "above"),
  v0_2r0_0: spot(0, 36, 24, "above"),
  v1_3_0: spot(1, 50, 24, "above"),
  v1_3_1: spot(1, 64, 24, "above"),
  v1_3_2r1: spot(1, 78, 24, "above"),
  v0_0_1: spot(0, 22, 76),
  v0_0_2r0: spot(0, 36, 76),
  v1_0_3: spot(1, 50, 76),
  v1_1_3: spot(1, 64, 76),
  v1_2r1_3: spot(1, 78, 76),
  v2_3_3: { ...spot(2, 92, 50), accept: true },
});

/** What each request holds: "A0" has read 0; nothing for one that has not read or is done. */
function badgesOf(states: Map<string, VisitState>): Record<string, string> {
  const badges: Record<string, string> = {};
  for (const [key, { a, b }] of states) {
    const parts = [a.seen === null ? [] : [`A has ${a.seen}`], b.seen === null ? [] : [`B has ${b.seen}`]].flat();
    if (parts.length) badges[key] = parts.length === 2 ? `A ${a.seen}, B ${b.seen}` : parts[0]!;
  }
  return badges;
}

const ids = (states: Map<string, VisitState>, keep: (state: VisitState) => boolean) => [...states].filter(([, state]) => keep(state)).map(([key]) => key);
const marked = (keys: readonly string[], mark: VizMark): Record<string, VizMark> => Object.fromEntries(keys.map((key) => [key, mark]));

/**
 * Every order of the two requests as one graph, explored turn by turn, then the search for a wrong total.
 *
 * Marks: change = states found in this step; settled = found before, or a right ending; then change = the run that loses a visit.
 */
export function recordEveryOrder(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const { states } = unsafe;
  const badges = badgesOf(states);
  const turns = (state: VisitState) => state.a.done + state.b.done;
  const SAY = [
    "Draw one circle for each situation the two requests can be in. The number is the value of visits. At the start it is 0 and nobody has read anything.",
    "Either request may go first, so there are two ways on. The letter on an arrow says who takes a turn, and the note says what a request has read.",
    "After two turns there are three situations. In the outer two, one request has finished before the other began. In the middle one, both have read 0.",
    "After three turns, both requests in the outer states have read or will use the new value. The inner two hold a request that is about to write an old value.",
    "Every order ends after four turns, in one of two states: visits is 2, or visits is 1. The whole program fits in one picture, and no order is missing from it.",
  ];
  SAY.forEach((caption, turn) => {
    rec.step(
      automatonFrame({
        marks: { ...marked(ids(states, (s) => turns(s) < turn), "settled"), ...marked(ids(states, (s) => turns(s) === turn), "change") },
        hidden: ids(states, (s) => turns(s) > turn),
        badges,
      }),
      caption,
    );
  });

  const wrong = explore(twoVisits(UNSAFE), (state) => isOver(state, UNSAFE) && state.visits !== 2).path!;
  const all = everyOrder(UNSAFE);
  const lost = all.filter((run) => run.visits !== 2).length;
  rec.step(
    automatonFrame({
      marks: { ...marked([...states.keys()], "dim"), ...marked(statesAlong(wrong), "change") },
      edgeMarks: marked(arrowsAlong(wrong), "change"),
      badges,
      tape: { label: "Order", cells: wrong.map((edge) => edge.label), marks: marked(["0", "1", "2", "3"], "change") },
      result: { accepted: false, text: "A visit can be lost" },
    }),
    `Now ask the picture: can it end with visits at 1? Yes, and the path there is a recipe for the bug. Of the ${all.length} possible orders, ${lost} lose a visit. Yet a test on a quiet machine nearly always runs one of the other ${all.length - lost}.`,
  );
  return rec.done();
}

/**
 * The same search with a lock: two lanes that never mix, and one ending.
 *
 * Marks: focus = the lane being followed; settled = where every order ends.
 */
export function recordLocked(): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const { states } = locked;
  const badges = badgesOf(states);
  const lane = (first: "a" | "b") => ids(states, (state) => state[first].done > 0 && state[first].done >= state[first === "a" ? "b" : "a"].done && !isOver(state, LOCKED));
  const end = ids(states, (state) => isOver(state, LOCKED));
  const top = ["v0_0_0", ...lane("a"), ...end];
  const bottom = ["v0_0_0", ...lane("b"), ...end];
  const along = (keys: string[]) => LOCKED_PICTURE.transitions.filter((t) => keys.includes(t.from) && keys.includes(t.to)).map((t) => `${t.from}>${t.to}`);

  rec.step(automatonFrame({ marks: { v0_0_0: "focus" }, badges }), "Now each request takes a lock before it reads, and gives it back when it has written. These are all the situations the two can be in.", LOCKED_LINES.lock);
  rec.step(
    automatonFrame({ marks: marked(["v0_1_0", "v0_2r0_0"], "focus"), badges }),
    "Say A gets the lock. In these states B wants a turn and cannot have one: it is waiting for the lock. That is why only one arrow leaves each of them.",
    [LOCKED_LINES.lock, LOCKED_LINES.read],
  );
  rec.step(automatonFrame({ marks: marked(top, "focus"), edgeMarks: marked(along(top), "focus"), badges }), "A writes 1 and gives the lock back. Only then does B read, so it reads 1 and writes 2.", LOCKED_LINES.write);
  rec.step(automatonFrame({ marks: marked(bottom, "focus"), edgeMarks: marked(along(bottom), "focus"), badges }), "If B gets the lock first, the same happens the other way around.", LOCKED_LINES.write);
  rec.step(
    automatonFrame({ marks: { ...marked([...states.keys()], "settled") }, badges, result: { accepted: true, text: "Always 2" } }),
    `All ${states.size} states are here, and the only one with no way on has visits at 2. This is not “we tried it many times”. No order is left that could go wrong.`,
  );
  return rec.done();
}
