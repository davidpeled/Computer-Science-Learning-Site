import { createRecorder, emptyTable, traceCellKey, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { lineOf, runTurns, timeTable, type Turn, type TurnStep } from "@cs/concurrency-shared";
import { ATOMIC_SOURCE, GUARDED_SOURCE, SEARCH_SOURCE, UNSAFE_SOURCE } from "./source";

/* ───────────────────────── The last seat ───────────────────────── */

interface Show {
  free: number;
  tickets: string[];
}
interface Buyer {
  /** What it read, for the unsafe version. */
  free: number;
}
type SeatTurn = Turn<Show, Buyer>;

/** Every step ends at an await, so the other buyer can get in between any two of them. */
const UNSAFE: readonly TurnStep<Show, Buyer>[] = [
  {
    name: "look",
    run: (show, mine) => {
      mine.free = show.free;
      if (mine.free === 0) return "stop";
    },
  },
  { name: "take", run: (show, mine) => void (show.free = mine.free - 1) },
  { name: "ticket", run: (show, _, who) => void show.tickets.push(who) },
];

/** The database looks and takes in one step. */
const ATOMIC: readonly TurnStep<Show, Buyer>[] = [
  {
    name: "take",
    run: (show, mine) => {
      mine.free = show.free;
      if (show.free === 0) return "stop";
      show.free -= 1;
    },
  },
  { name: "ticket", run: (show, _, who) => void show.tickets.push(who) },
];

const sell = (steps: readonly TurnStep<Show, Buyer>[], order: string): SeatTurn[] =>
  runTurns(steps, [...order], { free: 1, tickets: [] as string[] }, () => ({ free: 0 }));
export const sellUnsafe = (order: string) => sell(UNSAFE, order);
export const sellAtomic = (order: string) => sell(ATOMIC, order);

const ROWS = [
  ["A", "Ana"],
  ["B", "Ben"],
  ["free", "Free seats"],
  ["tickets", "Tickets"],
] as const;
export const UNSAFE_SHAPE = timeTable("Turn", ROWS, 6);
export const ATOMIC_SHAPE = timeTable("Turn", ROWS, 3);

/** The table after some of the turns. The turn just taken is marked. */
function seatFrame(shape: typeof UNSAFE_SHAPE, turns: readonly SeatTurn[], cell: (turn: SeatTurn) => string, mark: VizMark): TraceFrame {
  const values = emptyTable(shape);
  for (const turn of turns) {
    values[turn.worker === "A" ? 0 : 1]![turn.turn] = cell(turn);
    values[2]![turn.turn] = String(turn.shared.free);
    values[3]![turn.turn] = String(turn.shared.tickets.length);
  }
  const now = turns.at(-1);
  const cellMarks: Record<string, VizMark> = {};
  if (now) {
    const column = `t${now.turn + 1}`;
    cellMarks[traceCellKey(now.worker, column)] = mark;
    if (mark === "change") cellMarks[traceCellKey(now.step === "take" ? "free" : "tickets", column)] = mark;
  }
  return { table: { values, cellMarks } };
}

const total = (turns: readonly SeatTurn[], ok: boolean): Pick<TraceFrame, "verdict"> => {
  const sold = turns.at(-1)!.shared.tickets.length;
  return { verdict: { holds: ok, text: `1 seat, ${sold} ${sold === 1 ? "ticket" : "tickets"}` } };
};

/** Two buyers, one seat: first an order that works, then one that sells the seat twice. */
export function recordLastSeat(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const LINE = { look: lineOf(UNSAFE_SOURCE, "db.get"), take: lineOf(UNSAFE_SOURCE, "db.set"), ticket: lineOf(UNSAFE_SOURCE, "db.add") } as Record<string, number>;
  const cell = ({ step, mine }: SeatTurn) => (step === "look" ? `sees ${mine.free}` : step === "take" ? `writes ${mine.free - 1}` : "gets ticket");
  const play = (order: string, says: readonly string[]) => {
    const turns = sellUnsafe(order);
    if (turns.length !== says.length) throw new Error("One caption per turn.");
    turns.forEach((turn, i) =>
      rec.step(seatFrame(UNSAFE_SHAPE, turns.slice(0, i + 1), cell, turn.step === "look" ? "focus" : "change"), says[i]!, turn.shared.free === 0 && turn.step === "look" && turn.mine.free === 0 ? lineOf(UNSAFE_SOURCE, "sold out") : LINE[turn.step]),
    );
    return turns;
  };

  rec.step(seatFrame(UNSAFE_SHAPE, [], cell, "focus"), "One seat is left. Ana and Ben both press Buy, so this function runs twice at the same time.", 1);
  const good = play("AAAB", [
    "Ana's call looks first and sees 1 free seat.",
    "It writes 0 back. The seat is taken.",
    "And Ana gets a ticket.",
    "Only now does Ben's call look. It sees 0 and answers “sold out”.",
  ]);
  rec.step({ ...seatFrame(UNSAFE_SHAPE, good, cell, "focus"), ...total(good, true) }, "This is what you see when you try it yourself, one click after the other. Every test passes.");
  const bad = play("ABABAB", [
    "The same code, another order. Ana's call looks and sees 1 free seat.",
    "While it waits for the database, Ben's call looks too. It also sees 1.",
    "Ana's call has checked, so it takes the seat and writes 0.",
    "Ben's call has checked as well. What it saw is no longer true, but it does not look again. It writes 0 once more.",
    "Ana gets a ticket.",
    "And so does Ben.",
  ]);
  rec.step(
    { ...seatFrame(UNSAFE_SHAPE, bad, cell, "change"), ...total(bad, false) },
    "Two people, one chair. The check was right when it was made and wrong when it was used.",
    [LINE.look!, lineOf(UNSAFE_SOURCE, "sold out"), LINE.take!],
  );
  return rec.done();
}

/** The same two buyers when the database checks and takes in one step. */
export function recordAtomic(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const update = [lineOf(ATOMIC_SOURCE, "db.run"), lineOf(ATOMIC_SOURCE, "UPDATE"), lineOf(ATOMIC_SOURCE, ");")];
  const cell = ({ step, mine }: SeatTurn) => (step === "ticket" ? "gets ticket" : mine.free === 0 ? "changes 0 rows" : "changes 1 row");
  const turns = sellAtomic("ABA");
  rec.step(seatFrame(ATOMIC_SHAPE, [], cell, "focus"), "Now the check and the change are one statement. The database runs it as a single step, so nobody can get between the two halves.", update);
  rec.step(seatFrame(ATOMIC_SHAPE, turns.slice(0, 1), cell, "change"), "Ana's statement finds a free seat and takes it. The answer is “1 row changed”.", update);
  rec.step(seatFrame(ATOMIC_SHAPE, turns.slice(0, 2), cell, "focus"), "Ben's comes right behind it. No row has free > 0 any more, so nothing changes, and the answer says so: “sold out”.", [...update, lineOf(ATOMIC_SOURCE, "sold out")]);
  rec.step({ ...seatFrame(ATOMIC_SHAPE, turns, cell, "change"), ...total(turns, true) }, "Ana gets the ticket. Swap the two and Ben gets it. Either is fine, because in every order one seat gives one ticket.", lineOf(ATOMIC_SOURCE, "db.add"));
  return rec.done();
}

/* ───────────────────────── The late answer ───────────────────────── */

export const SEARCH_SHAPE = timeTable("× 100 ms", [["ca", "“ca”"], ["cat", "“cat”"], ["screen", "On screen"]], 5);

/** Two searches: when each is sent and when its answer arrives, as columns of the table. */
export const SEARCHES = [
  { id: "ca", sent: 1, back: 5 },
  { id: "cat", sent: 2, back: 3 },
] as const;

/** What is on the screen after each moment, with or without the check for a newer search. */
export function screens(guarded: boolean): string[] {
  let latest = 0;
  let screen = "";
  const mine = new Map<string, number>();
  return Array.from({ length: 5 }, (_, i) => {
    for (const search of SEARCHES) {
      if (search.sent === i + 1) mine.set(search.id, ++latest);
      if (search.back === i + 1 && !(guarded && mine.get(search.id) !== latest)) screen = search.id;
    }
    return screen;
  });
}

/** Somebody types “ca”, then “cat”, and the first answer is the slow one. */
export function recordSearch(guarded: boolean): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const source = guarded ? GUARDED_SOURCE : SEARCH_SOURCE;
  const screen = screens(guarded);
  const frame = (moment: number, marks: Record<string, VizMark>): TraceFrame => ({
    table: {
      values: [
        ...SEARCHES.map((search) =>
          screen.map((_, i) => (i >= moment || i + 1 < search.sent ? null : i + 1 === search.sent ? "sent" : i + 1 < search.back ? "waits" : i + 1 === search.back ? "answer" : null)),
        ),
        screen.map((text, i) => (i < moment && text ? `results for ${text}` : null)),
      ],
      cellMarks: marks,
    },
  });
  const key = traceCellKey;
  const fetchLine = lineOf(source, "fetchResults");
  const showLine = lineOf(source, "show(");
  rec.step(frame(1, { [key("ca", "t1")]: "focus" }), guarded ? "The same typing again. This time each search takes a number. “ca” is number 1, and so far the latest is 1." : "Somebody types “ca” into a search box, and the first request goes out.", guarded ? lineOf(source, "++latest") : fetchLine);
  rec.step(frame(2, { [key("cat", "t2")]: "focus" }), guarded ? "“cat” is number 2, so now the latest is 2." : "They type one more letter. The second request goes out while the first one is still on its way.", guarded ? lineOf(source, "++latest") : fetchLine);
  rec.step(frame(3, { [key("cat", "t3")]: "focus", [key("screen", "t3")]: "change" }), guarded ? "The answer for “cat” arrives. Its number is the latest, so it is shown." : "The answer for “cat” is quick, and the page shows it. All is well.", guarded ? [lineOf(source, "mine !=="), showLine] : showLine);
  if (guarded) {
    rec.step(
      { ...frame(5, { [key("ca", "t5")]: "dim", [key("screen", "t5")]: "settled" }), verdict: { holds: true, text: "The box and the list agree" } },
      "The late answer for “ca” is number 1, and the latest is 2. It is out of date, so the function returns without showing it.",
      lineOf(source, "mine !=="),
    );
  } else {
    rec.step(frame(5, { [key("ca", "t5")]: "focus", [key("screen", "t5")]: "change" }), "Then the slow answer for “ca” arrives, and the function does what it was told: it shows it.", showLine);
    rec.step(
      { ...frame(5, { [key("screen", "t5")]: "change" }), verdict: { holds: false, text: "Typed “cat”, shown “ca”" } },
      "The box says “cat” and the list belongs to “ca”. Requests do not come back in the order you sent them.",
    );
  }
  return rec.done();
}
