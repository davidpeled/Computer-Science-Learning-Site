import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { defineTrace, lineOf, type TraceFrame, type TraceShape } from "@cs/compilation-shared";
import { PROGRAM_SOURCE } from "./source";

export const ARGUMENT = 3;

/** One activation: a record on the run-time stack. */
interface Activation {
  name: string;
  n?: number;
  /** The value it will return, once known. */
  result?: number;
  /** Which activation called it, and where in the caller execution resumes. */
  caller?: string;
  resume?: string;
  /** main's local. */
  x?: number;
}

/** What happens, in order: a call pushes a record, a return pops one. */
export type CallEvent = { kind: "call"; n: number } | { kind: "test"; n: number; base: boolean } | { kind: "return"; n: number; value: number } | { kind: "store"; x: number };

/** Runs fact(n) for real, reporting every call, test and return. */
export function runFact(n: number, on: (event: CallEvent) => void): number {
  const fact = (k: number): number => {
    on({ kind: "call", n: k });
    const base = k <= 1;
    on({ kind: "test", n: k, base });
    const value = base ? 1 : k * fact(k - 1);
    on({ kind: "return", n: k, value });
    return value;
  };
  const x = fact(n);
  on({ kind: "store", x });
  return x;
}

const FIELDS = [
  { id: "result", label: "result" },
  { id: "param", label: "n" },
  { id: "local", label: "x (local)" },
  { id: "link", label: "control link" },
  { id: "resume", label: "return to" },
];

const NAMES = ["main", ...Array.from({ length: ARGUMENT }, (_, i) => `fact(${ARGUMENT - i})`)];

export const SHAPE: TraceShape = defineTrace({
  stack: { label: "Run-time stack", vertical: true },
  table: { label: "Activation records", corner: "", columns: NAMES.map((name, i) => ({ id: `a${i}`, label: name })), rows: FIELDS },
  output: { label: "Calls and returns" },
});

const line = (needle: string) => lineOf(PROGRAM_SOURCE, needle);
export const LINES = {
  main: line("function main"),
  call: line("const x = fact(3)"),
  test: line("if (n <= 1)"),
  base: line("return 1;"),
  recurse: line("return n * fact(n - 1)"),
  print: line("print(x)"),
} as const;

/**
 * Runs main, which calls fact(3), and records the run-time stack: one step per call (a record pushed, its fields
 * filled), per test of the base case, per return (the result written, the record popped) and the final store.
 *
 * Marks: focus = the running activation; change = the record just pushed or the field just written; dim = a
 * record that has been popped (its column stays, empty of meaning); settled = the result handed back.
 */
export function recordCalls(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const stack: Activation[] = [{ name: "main" }];
  const popped = new Set<string>();
  const lines: string[] = [];
  const records = new Map<string, Activation>([["main", stack[0]!]]);
  const column = (name: string) => `a${NAMES.indexOf(name)}`;
  const frame = (patch: { action: TraceFrame["action"]; changed?: { name: string; field?: string }; line?: number }): TraceFrame => {
    const values = FIELDS.map((field) =>
      NAMES.map((name) => {
        const a = records.get(name);
        if (!a) return null;
        switch (field.id) {
          case "result":
            return a.name === "main" ? "–" : a.result === undefined ? "?" : String(a.result);
          case "param":
            return a.n === undefined ? "–" : String(a.n);
          case "local":
            return a.name === "main" ? (a.x === undefined ? "?" : String(a.x)) : "–";
          case "link":
            return a.caller ?? "–";
          default:
            return a.resume ?? "–";
        }
      }),
    );
    const top = stack.at(-1)!;
    const columnMarks: Record<string, VizMark> = { [column(top.name)]: "focus" };
    for (const name of popped) columnMarks[column(name)] = "dim";
    const cellMarks: Record<string, VizMark> = {};
    if (patch.changed?.field) cellMarks[`${patch.changed.field}:${column(patch.changed.name)}`] = "change";
    const stackMarks: Record<number, VizMark> = { [stack.length - 1]: patch.changed && !patch.changed.field ? "change" : "focus" };
    return {
      action: patch.action,
      stack: { cells: stack.map((a) => ({ text: a.name, note: a.name === "main" ? `x = ${a.x ?? "?"}` : `n = ${a.n}, result ${a.result ?? "?"}` })), marks: stackMarks },
      table: { values, columnMarks, cellMarks },
      output: { lines: [...lines], ...(patch.line !== undefined && { marks: { [patch.line]: "change" } }) },
    };
  };

  rec.step(frame({ action: { text: "start main" } }), `The program starts in main, whose record is the first on the stack: it has room for its local x, not yet set.`, LINES.main);
  runFact(ARGUMENT, (event) => {
    if (event.kind === "call") {
      const caller = stack.at(-1)!;
      const name = `fact(${event.n})`;
      const a: Activation = { name, n: event.n, caller: caller.name, resume: caller.name === "main" ? "x = □" : "n * □" };
      stack.push(a);
      records.set(name, a);
      lines.push(`${caller.name} calls ${name}`);
      rec.step(
        frame({ action: { text: `call ${name}`, mark: "change" }, changed: { name }, line: lines.length - 1 }),
        caller.name === "main"
          ? `main calls fact(${event.n}). The call pushes a new record: the argument n = ${event.n}, a slot for the result, a control link back to main's record, and where to resume in main, the assignment to x.`
          : `${caller.name} calls fact(${event.n}) and waits. A second fact is now active, with its own n = ${event.n}: the two n's live in different records, so they never clash.`,
        caller.name === "main" ? LINES.call : LINES.recurse,
      );
    } else if (event.kind === "test") {
      if (event.base)
        rec.step(frame({ action: { text: `n = ${event.n}: base case`, mark: "focus" } }), `In fact(${event.n}), n <= 1 holds: no further call. The stack is as deep as it will get, ${stack.length} records.`, LINES.test);
    } else if (event.kind === "return") {
      const a = stack.at(-1)!;
      a.result = event.value;
      const after = stack.at(-2)!;
      rec.step(
        frame({ action: { text: `fact(${event.n}) returns ${event.value}`, mark: "settled" }, changed: { name: a.name, field: "result" } }),
        event.n <= 1
          ? `fact(${event.n}) returns 1: it writes 1 into its result slot, where its caller will find it.`
          : `fact(${event.n}) gets ${event.value / event.n} back from its call and returns ${event.n} × ${event.value / event.n} = ${event.value}, resuming at n * □ as its record says.`,
        event.n <= 1 ? LINES.base : LINES.recurse,
      );
      stack.pop();
      popped.add(a.name);
      lines.push(`${a.name} returns ${event.value} to ${after.name}`);
      rec.step(
        frame({ action: { text: `pop ${a.name}`, mark: "change" }, line: lines.length - 1 }),
        `Its record is popped: control follows the control link back to ${after.name}, and everything fact(${event.n}) had is gone. Popping is all it takes to free it.`,
        after.name === "main" ? LINES.call : LINES.recurse,
      );
    } else {
      stack[0]!.x = event.x;
      rec.step(
        { ...frame({ action: { text: `x = ${event.x}`, mark: "settled" }, changed: { name: "main", field: "local" } }), verdict: { holds: true, text: `fact(${ARGUMENT}) = ${event.x}, and the stack is back to main` } },
        `main stores the result in x. The stack grew to ${ARGUMENT + 1} records and shrank back, in exactly the reverse order: last called, first returned.`,
        LINES.print,
      );
    }
  });
  return rec.done();
}
