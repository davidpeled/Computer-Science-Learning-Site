import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import {
  defineTrace,
  lineOf,
  lowerAssignment,
  parseAssignment,
  postorder,
  showExpr,
  tokenize,
  type Assignment,
  type TraceFrame,
  type TraceGroup,
  type TraceShape,
} from "@cs/compilation-shared";
import { BODY, CONDITION, FIRST, showBool, translateIf, type Bool, type Event, type Lists } from "./backpatch";
import { BACKPATCH_SOURCE, GEN_SOURCE } from "./source";

/** The textbook's example 6.10: the same subexpression twice. */
export const STATEMENT_TEXT = "a = b * -c + b * -c";
export const STATEMENT: Assignment = parseAssignment(STATEMENT_TEXT);
export const LOWERED = lowerAssignment(STATEMENT);

const TOKENS = tokenize(STATEMENT_TEXT).map((t) => t.text);

/** One quadruple per instruction: op, arg1, arg2, result (figure 6.11). */
export function quadruple(instruction: string): [string, string, string, string] {
  const [result, rhs] = instruction.split(" = ") as [string, string];
  const parts = rhs.split(" ");
  if (parts.length === 3) return [parts[1]!, parts[0]!, parts[2]!, result];
  if (parts[0] === "minus") return ["minus", parts[1]!, "", result];
  return ["=", parts[0]!, "", result];
}

export const QUAD_SHAPE: TraceShape = defineTrace({
  input: { label: "Statement" },
  table: {
    label: "Quadruples",
    corner: "",
    columns: ["op", "arg1", "arg2", "result"].map((id) => ({ id, label: id })),
    rows: LOWERED.code.map((_, i) => ({ id: `q${i}`, label: String(i) })),
  },
  output: { label: "Code" },
});

const genLine = (needle: string) => lineOf(GEN_SOURCE, needle);

/**
 * Translates the statement children first, as gen recurses: one step per operator, each emitting one instruction
 * into a new temporary, then the copy into a. Under the statement, each piece already translated is bracketed with
 * the temporary that holds its value, so the expression visibly shrinks to one name.
 *
 * Marks: focus = the tokens of the operator being translated and its operands' brackets; change = the instruction
 * and the quadruple just emitted; settled = every instruction, at the end.
 */
export function recordGen(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const rows: (string | null)[][] = LOWERED.code.map(() => [null, null, null, null]);
  const lines: string[] = [];
  let groups: TraceGroup[] = [];
  const frame = (patch: { focus?: [number, number]; row?: number; action?: TraceFrame["action"]; settled?: boolean }): TraceFrame => {
    const marks: Record<number, VizMark> = {};
    if (patch.focus) for (let i = patch.focus[0]; i <= patch.focus[1]; i++) marks[i] = "focus";
    return {
      ...(patch.action && { action: patch.action }),
      input: { cells: TOKENS, marks, groups: groups.map((g) => ({ ...g })) },
      table: { values: rows.map((r) => [...r]), ...(patch.row !== undefined && { rowMarks: { [`q${patch.row}`]: "change" } }), ...(patch.settled && { columnMarks: { result: "settled" } }) },
      output: {
        lines: [...lines],
        ...(patch.row !== undefined && { marks: { [patch.row]: "change" } }),
        ...(patch.settled && { marks: Object.fromEntries(lines.map((_, i) => [i, "settled" as VizMark])) }),
      },
    };
  };
  rec.step(
    frame({}),
    `Three-address code has at most one operator per instruction, so ${STATEMENT_TEXT} must be taken apart. gen walks the syntax tree children first; a name or a number needs no code, it is its own address.`,
    genLine('return e.kind === "id"'),
  );
  for (const node of postorder(STATEMENT.value)) {
    if (node.kind !== "bin" && node.kind !== "neg") continue;
    const index = LOWERED.emittedBy.get(node.id)!;
    const instruction = LOWERED.code[index]!;
    const temp = LOWERED.address.get(node.id)!;
    const span = node.span!;
    groups = groups.filter((g) => g.to < span[0] || g.from > span[1]);
    rec.step(
      frame({ focus: span, action: { text: `translate ${showExpr(node)}`, mark: "focus" } }),
      node.kind === "neg"
        ? `-c: its operand c is already an address, so one instruction computes it.`
        : `${showExpr(node)}: both operands have addresses now (${LOWERED.address.get(node.left.id)} and ${LOWERED.address.get(node.right.id)}).`,
      node.kind === "neg" ? genLine("const arg = gen(e.arg") : genLine("const right = gen(e.right"),
    );
    rows[index] = quadruple(instruction);
    lines.push(instruction);
    groups.push({ from: span[0], to: span[1], label: temp, mark: "change" });
    rec.step(
      frame({ row: index, action: { text: `emit ${instruction}`, mark: "change" } }),
      `A new temporary, ${temp}, holds its value: emit ${instruction}. From now on that whole piece of the expression is just ${temp}.`,
      genLine("code.push"),
    );
    groups.at(-1)!.mark = "settled";
  }
  const last = LOWERED.code.length - 1;
  rows[last] = quadruple(LOWERED.code[last]!);
  lines.push(LOWERED.code[last]!);
  rec.step(
    frame({ row: last, action: { text: `emit ${LOWERED.code[last]}`, mark: "change" } }),
    `The assignment copies the last temporary into a. ${LOWERED.code.length} instructions, each with at most three addresses: two operands and a result.`,
  );
  rec.step(
    frame({ settled: true }),
    `Each quadruple names its result explicitly, so instructions can be moved around by an optimizer without renumbering. Note that t1, t2 and t3, t4 compute the same thing twice: the next step would be to notice that.`,
  );
  return rec.done();
}

/* ────────────────────────── Backpatching ────────────────────────── */

const CONDITION_TOKENS = `${showBool(CONDITION)}`.split(" ");

/** The tokens each part of the condition covers: a relation is 3 tokens, an operator 1. */
export function spans(b: Bool, from = 0, out = new Map<string, [number, number]>()): Map<string, [number, number]> {
  if (b.kind === "rel") out.set(b.id, [from, from + 2]);
  else {
    spans(b.left, from, out);
    const left = out.get(b.left.id)!;
    spans(b.right, left[1] + 2, out);
    out.set(b.id, [from, out.get(b.right.id)![1]]);
  }
  return out;
}

const NODES: { id: string; label: string }[] = [
  { id: "r1", label: "x < 100" },
  { id: "r2", label: "x > 200" },
  { id: "r3", label: "x != y" },
  { id: "and", label: "&&" },
  { id: "or", label: "||" },
];

export const PATCH_SHAPE: TraceShape = defineTrace({
  input: { label: "Condition" },
  table: { label: "Jump lists", columns: [{ id: "t", label: "truelist" }, { id: "f", label: "falselist" }], rows: NODES },
  output: { label: "Code", start: FIRST },
});

const patchLine = (needle: string) => lineOf(BACKPATCH_SOURCE, needle);
const list = (l: number[]) => `{ ${l.join(", ")} }`;

/**
 * Translates if (x < 100 || x > 200 && x != y) x = 0 by backpatching, one step per thing the translation does:
 * emit an instruction (a jump with a hole), record a part's true and false lists, fill holes when a target
 * becomes known. Instructions are numbered from 100 as in the textbook.
 *
 * Marks: focus = the tokens of the part being translated, and the lists being read; change = the instruction just
 * emitted, the holes just filled, the lists just made; settled = the finished code.
 */
export function recordBackpatch(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const events: Event[] = [];
  const final = translateIf(CONDITION, BODY, (event) => events.push(event));
  const where = spans(CONDITION);
  const code: string[] = [];
  const lists = new Map<string, Lists>();
  const numbered = () => [...code];
  const values = () => NODES.map((n) => (lists.has(n.id) ? [list(lists.get(n.id)!.t), list(lists.get(n.id)!.f)] : [null, null]));
  const frame = (patch: { span?: [number, number]; lines?: number[]; lineMark?: VizMark; rows?: string[]; cells?: Record<string, VizMark>; action?: TraceFrame["action"] }): TraceFrame => {
    const marks: Record<number, VizMark> = {};
    if (patch.span) for (let i = patch.span[0]; i <= patch.span[1]; i++) marks[i] = "focus";
    return {
      ...(patch.action && { action: patch.action }),
      input: { cells: CONDITION_TOKENS, marks },
      table: { values: values(), ...(patch.rows && { rowMarks: Object.fromEntries(patch.rows.map((r) => [r, "change" as VizMark])) }), ...(patch.cells && { cellMarks: patch.cells }) },
      output: { lines: numbered(), marks: Object.fromEntries((patch.lines ?? []).map((l) => [l - FIRST, patch.lineMark ?? "change"])) },
    };
  };
  rec.step(
    frame({}),
    `if (${showBool(CONDITION)}) ${BODY}: each comparison becomes a conditional jump and a plain jump. Where they jump to is not known yet when they are emitted, so they are left with a hole, _, and put on a list to fill later.`,
    patchLine("function cond"),
  );
  for (const [k, event] of events.entries()) {
    if (event.kind === "emit") {
      code.push(textAt(final, event.at));
      if (event.node === "body") {
        rec.step(frame({ lines: [event.at], action: { text: `emit ${BODY}` } }), `The body, ${BODY}, is instruction ${event.at}.`);
        continue;
      }
      const rel = event.node;
      const second = events[k - 1]?.kind === "emit" && events[k - 1]!.node === rel;
      if (!second) continue; // record the pair in one step, below
      rec.step(
        frame({ span: where.get(rel), lines: [event.at - 1, event.at], action: { text: `emit ${event.at - 1} and ${event.at}`, mark: "change" } }),
        `${NODES.find((n) => n.id === rel)!.label}: instruction ${event.at - 1} jumps if it holds, ${event.at} if it does not. Both targets are holes for now.`,
        patchLine("const f = [emit"),
      );
    } else if (event.kind === "lists") {
      lists.set(event.node, event.lists);
      if (event.node.startsWith("r")) continue; // shown with the emit step
      const op = event.node === "or" ? "||" : "&&";
      rec.step(
        frame({ span: where.get(event.node), rows: [event.node], action: { text: `${op}: merge the lists`, mark: "change" } }),
        event.node === "or"
          ? `For ||, the whole is true if either side jumps to true, so its truelist is both truelists; it is false only when the right side is: ${list(event.lists.f)}.`
          : `For &&, the whole is true only when the right side is: truelist ${list(event.lists.t)}. It is false if either side is false, so its falselist merges both: ${list(event.lists.f)}.`,
        event.node === "or" ? patchLine("return { t: [...left.t") : patchLine("return { t: right.t"),
      );
    } else {
      for (const at of event.targets) code[at - FIRST] = code[at - FIRST]!.replace("goto _", `goto ${event.to}`);
      const why =
        event.why === "or"
          ? `In ${showBool(CONDITION)}, if the left side is false the right side must be tried: its code starts at ${event.to}. Fill the falselist of x < 100 with ${event.to}.`
          : event.why === "and"
            ? `In x > 200 && x != y, if the left side is true the right side decides: its code starts at ${event.to}. Fill the truelist of x > 200 with ${event.to}.`
            : event.why === "then"
              ? `The whole condition is done. Its truelist jumps to the body, which starts at the next instruction, ${event.to}: fill ${list(event.targets)} with ${event.to}.`
              : `After the body comes whatever follows the if, instruction ${event.to}: the falselist ${list(event.targets)} jumps there.`;
      rec.step(
        frame({ lines: event.targets, action: { text: `backpatch ${list(event.targets)} with ${event.to}`, mark: "change" } }),
        why,
        event.why === "or" ? patchLine("backpatch(left.f, m)") : event.why === "and" ? patchLine("backpatch(left.t, m)") : undefined,
      );
    }
  }
  rec.step(
    { ...frame({ lines: code.map((_, i) => FIRST + i), lineMark: "settled" }), verdict: { holds: true, text: "Every jump has a target" } },
    `No holes left, and every instruction was emitted exactly once, in one pass from left to right. This is the textbook's figure 6.45: a value that is true jumps to ${FIRST + code.length - 1}, one that is false to ${FIRST + code.length}.`,
  );
  return rec.done();
}

/** The text of an instruction as it was when emitted: its jump still a hole. */
function textAt(final: string[], at: number): string {
  return final[at - FIRST]!.replace(/goto \d+/, "goto _");
}
