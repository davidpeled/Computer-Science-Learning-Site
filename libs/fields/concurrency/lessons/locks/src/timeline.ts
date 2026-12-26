import { createRecorder, defineTrace, emptyTable, traceCellKey, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { lineOf, runJobs, runTurns, statusAt, timeTable, totalTicks, type JobRun, type Turn, type TurnStep } from "@cs/concurrency-shared";
import mutexSource from "./mutex.ts?raw";
import { SMALL_SOURCE, WHOLE_SOURCE } from "./source";

/* ───────────────────────── The waiting line ───────────────────────── */

export const LINE_SHAPE = defineTrace({
  input: { label: "Waiting line" },
  table: { label: "The lock", columns: [{ id: "now", label: "Now" }], rows: [{ id: "busy", label: "busy" }, { id: "inside", label: "Inside" }] },
  output: { label: "What happened" },
});

/** The same rules as mutex.ts, but with names, so the page can say who is where. */
export class NamedLock {
  inside: string | null = null;
  readonly line: string[] = [];
  /** Who got in, in order. */
  readonly entered: string[] = [];

  acquire(who: string) {
    if (this.inside === null) this.enter(who);
    else this.line.push(who);
  }
  release() {
    this.inside = null;
    const next = this.line.shift();
    if (next) this.enter(next);
  }
  private enter(who: string) {
    this.inside = who;
    this.entered.push(who);
  }
}

/** Three callers and one lock. Marks: settled = inside; change = what this step moves. */
export function recordLine(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const lock = new NamedLock();
  const happened: string[] = [];
  const show = (caption: string, line: number | readonly number[] | undefined, marks: { inside?: VizMark; joined?: boolean } = {}) =>
    rec.step(
      {
        input: lock.line.length > 0 ? { cells: [...lock.line], marks: marks.joined ? { [lock.line.length - 1]: "change" } : {} } : { cells: ["nobody"], marks: { 0: "dim" } },
        table: {
          values: [[lock.inside === null ? "false" : "true"], [lock.inside ?? "nobody"]],
          cellMarks: marks.inside ? { [traceCellKey("inside", "now")]: marks.inside } : {},
        },
        output: { lines: [...happened], marks: happened.length ? { [happened.length - 1]: "focus" } : {} },
      },
      caption,
      line,
    );
  const at = (needle: string, nth = 1) => lineOf(mutexSource, needle, nth);

  show("The lock is free: busy is false and nobody is in line.", [at("busy = false"), at("line: (")]);
  lock.acquire("A");
  happened.push("A acquires, gets in");
  show("A asks for the lock. It is free, so A sets busy to true and walks in. There is no await between looking and taking, so nobody can slip in.", [at("if (!this.busy)"), at("this.busy = true")], { inside: "change" });
  lock.acquire("B");
  happened.push("B acquires, waits");
  show("B asks too. The lock is busy, so B gets a promise and stands in line. Its code stops at the await.", at("new Promise"), { inside: "settled", joined: true });
  lock.acquire("C");
  happened.push("C acquires, waits");
  show("C joins behind B. Waiting costs nothing: neither of them runs, and the thread is free for others.", at("new Promise"), { inside: "settled", joined: true });
  lock.release();
  happened.push("A releases, B gets in");
  show("A is done and releases. The lock goes straight to B, the first in line. busy stays true, so a newcomer cannot jump the queue.", [at("this.line.shift"), at("if (next) next()")], { inside: "change" });
  lock.release();
  happened.push("B releases, C gets in");
  show("B releases, and it is C's turn.", [at("this.line.shift"), at("if (next) next()")], { inside: "change" });
  lock.release();
  happened.push("C releases, lock is free");
  show("C releases and nobody is waiting, so busy goes back to false. At every moment there was one caller inside at most.", at("else this.busy = false"), { inside: "settled" });
  return rec.done();
}

/* ───────────────────────── How much to lock ───────────────────────── */

interface Bank {
  balance: number;
  paid: number;
  holder: string | null;
}
interface Mine {
  saw: number;
}
type BankTurn = Turn<Bank, Mine>;

export const START_BALANCE = 100;
export const AMOUNTS: Record<string, number> = { A: 80, B: 50 };

const read: TurnStep<Bank, Mine>["run"] = (bank, mine, who) => {
  mine.saw = bank.balance;
  if (mine.saw < AMOUNTS[who]!) {
    if (bank.holder === who) bank.holder = null;
    return "stop";
  }
};
const write: TurnStep<Bank, Mine>["run"] = (bank, mine, who) => {
  bank.balance = mine.saw - AMOUNTS[who]!;
  bank.paid += AMOUNTS[who]!;
  bank.holder = null;
};
const isFree = (bank: Bank) => bank.holder === null;

/** The lock covers only the write, so it is taken and given back within one step. */
const SMALL: readonly TurnStep<Bank, Mine>[] = [
  { name: "read", run: read },
  { name: "write", ready: isFree, run: write },
];
/** The lock covers the read, the check and the write. */
const WHOLE: readonly TurnStep<Bank, Mine>[] = [
  { name: "lock", ready: isFree, run: (bank, _, who) => void (bank.holder = who) },
  { name: "read", run: read },
  { name: "write", run: write },
];

export const withdraw = (whole: boolean, order: string): BankTurn[] =>
  runTurns(whole ? WHOLE : SMALL, [...order], { balance: START_BALANCE, paid: 0, holder: null }, () => ({ saw: 0 }));

const BANK_ROWS = [
  ["A", "A: take 80"],
  ["B", "B: take 50"],
  ["balance", "Balance"],
  ["paid", "Paid out"],
] as const;
export const SMALL_SHAPE = timeTable("Turn", BANK_ROWS, 4);
export const WHOLE_SHAPE = timeTable("Turn", BANK_ROWS, 6);

export const SMALL_ORDER = "ABAB";
export const WHOLE_ORDER = "ABAABB";

/** Two withdrawals from one account, with the lock around the write only or around everything. */
export function recordWithdrawals(whole: boolean): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const shape = whole ? WHOLE_SHAPE : SMALL_SHAPE;
  const source = whole ? WHOLE_SOURCE : SMALL_SOURCE;
  const turns = withdraw(whole, whole ? WHOLE_ORDER : SMALL_ORDER);
  const cell = ({ step, waited, mine, worker }: BankTurn) =>
    waited ? "waits" : step === "lock" ? "locks" : step === "write" ? `writes ${mine.saw - AMOUNTS[worker]!}` : mine.saw < AMOUNTS[worker]! ? `sees ${mine.saw}: refused` : `sees ${mine.saw}`;
  const frame = (count: number): TraceFrame => {
    const values = emptyTable(shape);
    const cellMarks: Record<string, VizMark> = {};
    for (const turn of turns.slice(0, count)) {
      values[turn.worker === "A" ? 0 : 1]![turn.turn] = cell(turn);
      values[2]![turn.turn] = String(turn.shared.balance);
      values[3]![turn.turn] = String(turn.shared.paid);
    }
    const now = turns[count - 1];
    if (now) {
      const column = `t${count}`;
      cellMarks[traceCellKey(now.worker, column)] = now.waited ? "dim" : now.step === "write" ? "change" : "focus";
      if (now.step === "write") for (const row of ["balance", "paid"]) cellMarks[traceCellKey(row, column)] = "change";
    }
    return { table: { values, cellMarks } };
  };
  const LINE: Record<string, number> = { lock: lineOf(source, "lock.run"), read: lineOf(source, "db.get"), write: lineOf(source, "db.set") };
  const says = whole
    ? [
        "A takes the lock before it does anything else.",
        "B wants the lock as well, and has to wait. It has not read the balance yet, and that is the point.",
        "A reads 100. That is enough for 80.",
        "A writes 20 and gives the lock back. Nobody could touch the balance between its read and its write.",
        "The lock passes to B. This is the same step as before, now with success.",
        "B reads 20, the true balance. That is not enough for 50, so it is refused.",
      ]
    : [
        "A reads the balance. 100 is enough for 80.",
        "B reads it too. Reading needs no lock here, and 100 is enough for 50 as well.",
        "A takes the lock, writes 20 and gives it back.",
        "B takes the lock, politely waits its turn, and writes 50, worked out from the balance it saw before A paid.",
      ];
  rec.step(
    frame(0),
    whole ? "Now the lock goes around the read, the check and the write. The account holds 100 again." : "An account holds 100. A wants 80 and B wants 50, so only one of them can be paid. The write is behind a lock, so it looks safe.",
    LINE.write,
  );
  turns.forEach((turn, i) => rec.step(frame(i + 1), says[i]!, turn.step === "read" && turn.mine.saw < AMOUNTS[turn.worker]! ? [LINE.read!, lineOf(source, "refused")] : LINE[turn.step]));
  const { paid } = turns.at(-1)!.shared;
  rec.step(
    { ...frame(turns.length), verdict: { holds: paid <= START_BALANCE, text: `${paid} paid out of ${START_BALANCE}` } },
    whole
      ? "One is paid and one is refused, in every order. The part between acquire and release is called the critical section, and it has to hold everything that belongs together."
      : "The bank has paid 130 out of 100, and the account still says 50. The lock worked perfectly. It was around the wrong lines.",
  );
  return rec.done();
}

/* ───────────────────────── One lock or many ───────────────────────── */

/** Four payments of 200 ms each, for two accounts. */
export const PAYMENTS = [
  { id: "ana1", label: "Ana, first", ticks: 2, key: "ana" },
  { id: "ben1", label: "Ben, first", ticks: 2, key: "ben" },
  { id: "ana2", label: "Ana, second", ticks: 2, key: "ana" },
  { id: "ben2", label: "Ben, second", ticks: 2, key: "ben" },
];
export const ONE_LOCK = runJobs(PAYMENTS.map(({ id, ticks }) => ({ id, ticks })), 1);
export const TWO_LOCKS = runJobs(PAYMENTS.map(({ id, ticks, key }) => ({ id, ticks, key })), 1);
export const COST_SHAPE = timeTable("× 100 ms", PAYMENTS.map(({ id, label }) => [id, label] as const), totalTicks(ONE_LOCK));

/** One lock for the whole bank, then one for each account. Marks: focus = inside; dim = waiting. */
export function recordCost(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const frame = (runs: readonly JobRun[], ticks: number): TraceFrame => {
    const cellMarks: Record<string, VizMark> = {};
    const values = runs.map((run) =>
      Array.from({ length: totalTicks(ONE_LOCK) }, (_, tick) => {
        const status = statusAt(run, tick);
        if (tick >= ticks || status === "done") return null;
        cellMarks[traceCellKey(run.id, `t${tick + 1}`)] = status === "waits" ? "dim" : run.end <= ticks ? "settled" : "focus";
        return status === "waits" ? "waits" : "pays";
      }),
    );
    return { table: { values, cellMarks } };
  };
  rec.step(frame(ONE_LOCK, 0), "Four payments arrive at once, two for Ana's account and two for Ben's. Each one takes 200 ms.");
  rec.step(frame(ONE_LOCK, 2), "With one lock for the whole bank, Ana's first payment goes in and the other three wait.");
  rec.step(frame(ONE_LOCK, 4), "Next is Ben's first payment. It had to wait for Ana's, though they have nothing to do with each other.");
  rec.step({ ...frame(ONE_LOCK, 8), verdict: { holds: false, text: `One lock: ${totalTicks(ONE_LOCK) * 100} ms` } }, "It is correct, but everybody goes through one door.");
  rec.step(frame(TWO_LOCKS, 2), "Now each account gets a lock of its own. Ana's first payment and Ben's first run side by side.");
  rec.step(
    { ...frame(TWO_LOCKS, 4), verdict: { holds: true, text: `A lock per account: ${totalTicks(TWO_LOCKS) * 100} ms` } },
    "Payments for the same account still wait for each other, and only those. It takes half the time, and it is just as safe.",
  );
  return rec.done();
}
