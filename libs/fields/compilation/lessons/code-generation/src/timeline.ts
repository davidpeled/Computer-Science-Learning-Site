import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { defineTrace, lineOf, type TraceFrame, type TraceShape } from "@cs/compilation-shared";
import { BLOCK, BLOCK_TEXT, generate, LIVE_OUT, REGISTERS, VARIABLES, type Descriptors, type GenEvent } from "./codegen";
import { GENERATOR_SOURCE } from "./source";

export const SHAPE: TraceShape = defineTrace({
  input: { label: "Block" },
  table: {
    label: "Descriptors",
    corner: "",
    columns: [{ id: "has", label: "Contents" }],
    rows: [...REGISTERS, ...VARIABLES].map((id) => ({ id, label: id })),
  },
  output: { label: "Machine code" },
});

const line = (needle: string) => lineOf(GENERATOR_SOURCE, needle);
export const LINES = {
  descriptors: [line("// register descriptors"), line("// address descriptors")],
  found: line("if (found) return found"),
  free: line("const free ="),
  load: line("code.push(`LD"),
  copy: line("// a copy"),
  reuse: line("const rx ="),
  op: line("code.push(`${OPS"),
  store: line("for (const v of liveOut)"),
} as const;

const list = (vs: Iterable<string>) => [...vs].join(", ") || "–";
const and = (vs: string[]) => (vs.length <= 1 ? vs.join("") : `${vs.slice(0, -1).join(", ")} and ${vs.at(-1)}`);

/**
 * Generates code for the block and records every choice of getReg: one step per load, per operation, per copy
 * and per store at the end.
 *
 * Marks: focus = the instruction being translated; change = the machine instruction just emitted and the
 * descriptors it changed; dim = instructions already translated; settled = the finished code.
 */
export function recordCodegen(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const lines: string[] = [];
  let holds = new Map(REGISTERS.map((r) => [r, new Set<string>()]));
  let where = new Map<string, Set<string>>();
  const frame = (patch: { head?: number; changed?: string[]; action?: TraceFrame["action"]; done?: boolean; verdict?: TraceFrame["verdict"] }): TraceFrame => {
    const head = patch.head;
    const inputMarks: Record<number, VizMark> = {};
    BLOCK_TEXT.forEach((_, i) => {
      if (patch.done || (head !== undefined && i < head)) inputMarks[i] = "dim";
    });
    if (head !== undefined && head < BLOCK_TEXT.length) inputMarks[head] = "focus";
    return {
      ...(patch.action && { action: patch.action }),
      input: { cells: BLOCK_TEXT.map((t) => t.replaceAll(" ", "")), ...(head !== undefined && head < BLOCK_TEXT.length && { head }), marks: inputMarks },
      table: {
        values: [...REGISTERS.map((r) => [list(holds.get(r)!)]), ...VARIABLES.map((v) => [list(where.get(v) ?? (LIVE_OUT.includes(v) ? ["mem"] : []))])],
        cellMarks: Object.fromEntries((patch.changed ?? []).map((id) => [`${id}:has`, "change" as VizMark])),
      },
      output: { lines: [...lines], marks: patch.done ? Object.fromEntries(lines.map((_, i) => [i, "settled" as VizMark])) : lines.length ? { [lines.length - 1]: "change" } : {} },
      ...(patch.verdict && { verdict: patch.verdict }),
    };
  };
  const snapshot = (d: Descriptors) => {
    holds = new Map([...d.holds].map(([r, vs]) => [r, new Set(vs)]));
    where = new Map([...d.where].map(([v, rs]) => [v, new Set([...rs].sort((a, b) => (a === "mem" ? -1 : b === "mem" ? 1 : a.localeCompare(b))))]));
  };

  rec.step(
    frame({}),
    `A block of three-address code, a machine with three registers, and two tables. A register descriptor says what each register holds; an address descriptor says where the current value of each name can be found. At the start a, b, c and d are in memory, mem, the temporaries t, u and v do not exist yet, and every register is empty.`,
    LINES.descriptors,
  );

  let stored = 0;
  const caption = (event: GenEvent): string => {
    switch (event.kind) {
      case "load": {
        const s = BLOCK[event.i]!;
        const why =
          event.why === "empty"
            ? `${event.reg} is empty`
            : event.why === "safe"
              ? `no register is empty, but ${event.reg} holds ${and(event.evicted)}, whose value is still in memory, so losing it costs nothing`
              : `no register is free, so ${event.reg} is spilled: its values are stored first`;
        return `${s.text}: ${event.v} is not in any register, so it must be loaded. ${why[0]!.toUpperCase()}${why.slice(1)}. The descriptors now say ${event.reg} holds ${event.v}, and ${event.v} is in memory and in ${event.reg}.`;
      }
      case "op": {
        const s = BLOCK[event.i]!;
        const kept = event.already.length ? `${and(event.already)} ${event.already.length === 1 ? "is already in a register" : "are already in registers"}, so nothing is loaded. ` : "";
        const why =
          event.why === "reuse"
            ? `${s.x} can go into ${event.reg}, over ${event.evicted[0]}: ${event.evicted[0]} is not read again in this block, and ${LIVE_OUT.includes(event.evicted[0]!) ? "its value is in memory" : "it is a temporary nobody needs after this"}`
            : event.why === "empty"
              ? `${s.x} goes into ${event.reg}, which is empty`
              : `${s.x} goes into ${event.reg}, whose values are safe to lose`;
        return `${kept}${why}. Now ${s.x} is only in ${event.reg}${LIVE_OUT.includes(s.x) ? `: its memory copy is out of date until it is stored` : ", since a temporary has no place in memory"}.`;
      }
      case "copy":
        return `A copy needs no instruction of its own: ${BLOCK[event.i]!.x} is now wherever ${BLOCK[event.i]!.args[0]} is. The descriptors say ${event.reg} holds both, and ${BLOCK[event.i]!.x} is only there.`;
      case "store":
        return event.spill
          ? `${event.v} is only in ${event.reg}, which is about to be reused, so it is stored first.`
          : stored++ === 0
            ? `The block ends. ${and([...LIVE_OUT])} are live after it, so each must be in memory. ${event.v} is only in ${event.reg}, so it is stored back. The temporaries die here and are never stored.`
            : `${event.v} is only in ${event.reg} too, so it is stored as well. The other live names never lost their memory copy.`;
    }
  };

  generate(BLOCK, LIVE_OUT, REGISTERS, (event, d) => {
    snapshot(d);
    if (event.kind !== "copy") lines.push(event.instr);
    const changed =
      event.kind === "load"
        ? [event.reg, event.v, ...event.evicted]
        : event.kind === "op"
          ? [event.reg, BLOCK[event.i]!.x, ...event.evicted]
          : event.kind === "copy"
            ? [event.reg, BLOCK[event.i]!.x]
            : [event.v];
    const head = event.kind === "store" ? BLOCK.length : event.i;
    rec.step(
      frame({ head, changed, action: { text: event.kind === "copy" ? `${BLOCK[event.i]!.text}: no code` : event.instr, mark: "change" } }),
      caption(event),
      event.kind === "load" ? [LINES.free, LINES.load] : event.kind === "op" ? [LINES.reuse, LINES.op] : event.kind === "copy" ? LINES.copy : LINES.store,
    );
  });

  rec.step(
    frame({ done: true, verdict: { holds: true, text: `${lines.length} machine instructions, ${lines.filter((l) => l.startsWith("LD") || l.startsWith("ST")).length} of them memory moves` } }),
    `${BLOCK.length} instructions became ${lines.length}. Only ${lines.filter((l) => !l.startsWith("LD") && !l.startsWith("ST")).length} of them compute; the rest move values between memory and registers, which is why the choice of registers matters so much.`,
  );
  return rec.done();
}
