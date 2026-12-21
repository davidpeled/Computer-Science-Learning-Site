import { createRecorder, diagramFrame, type DiagramEdge, type DiagramFrame, type DiagramNode, type Timeline, type VizMark } from "@cs/visualization";
import { basicBlocks, blockCode, defineTrace, endsFlow, flowGraph, jumpTarget, lineOf, SUM_POSITIVE, type TraceFrame, type TraceShape } from "@cs/compilation-shared";
import { PARTITION_SOURCE } from "./source";

export const CODE = SUM_POSITIVE;
export const BLOCKS = basicBlocks(CODE);
export const GRAPH = flowGraph(CODE);

export const SHAPE: TraceShape = defineTrace({
  table: {
    label: "Three-address code",
    corner: "",
    columns: [
      { id: "code", label: "Instruction" },
      { id: "leader", label: "Leader" },
      { id: "block", label: "Block" },
    ],
    rows: CODE.map((_, i) => ({ id: `l${i + 1}`, label: String(i + 1) })),
  },
});

const line = (needle: string) => lineOf(PARTITION_SOURCE, needle);
export const LINES = {
  first: line("rule 1"),
  target: line("rule 2"),
  after: line("rule 3"),
  blocks: line("return starts.map"),
} as const;

/**
 * Finds the leaders by the textbook's three rules, then cuts the code into blocks: one step for the first
 * instruction, one per jump (its target and the instruction after it), one per block, and the end.
 *
 * Marks: focus = the jump being looked at; change = the leaders it adds, the block just cut; settled = the leaders,
 * and every block at the end; accent = the Leader column while the rules run.
 */
export function recordLeaders(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const leader: (string | null)[] = CODE.map(() => null);
  const block: (string | null)[] = CODE.map(() => null);
  const frame = (patch: { cells?: Record<string, VizMark>; rows?: Record<string, VizMark>; column?: string; verdict?: TraceFrame["verdict"] }): TraceFrame => ({
    table: {
      values: CODE.map((instruction, i) => [instruction, leader[i]!, block[i]!]),
      ...(patch.cells && { cellMarks: patch.cells }),
      ...(patch.rows && { rowMarks: patch.rows }),
      columnMarks: { [patch.column ?? "leader"]: "accent" },
    },
    ...(patch.verdict && { verdict: patch.verdict }),
  });
  rec.step(frame({}), `This code sums the positive elements of an array a of n ints. To optimize or generate code for it, the compiler first cuts it into basic blocks: runs of instructions with one way in, at the top, and one way out, at the bottom.`);
  leader[0] = "yes";
  rec.step(frame({ cells: { "l1:leader": "change" } }), `A leader is an instruction that starts a block. Rule 1: the first instruction is one.`, LINES.first);
  CODE.forEach((instruction, i) => {
    const target = jumpTarget(instruction);
    if (target === undefined) return;
    const cells: Record<string, VizMark> = { [`l${target}:leader`]: "change" };
    const added = [target];
    leader[target - 1] = "yes";
    if (i + 2 <= CODE.length) {
      leader[i + 1] = "yes";
      cells[`l${i + 2}:leader`] = "change";
      added.push(i + 2);
    }
    cells[`l${i + 1}:code`] = "focus";
    rec.step(
      frame({ cells }),
      `Instruction ${i + 1} is a ${endsFlow(instruction) ? "jump" : "conditional jump"} to ${target}. Rule 2: its target, ${target}, starts a block, because control can arrive there from here. Rule 3: so does ${i + 2 <= CODE.length ? `${i + 2}, the instruction after it, because control can arrive there by falling through` : "nothing after it: it is the last instruction"}.`,
      [LINES.target, LINES.after],
    );
  });
  for (const b of BLOCKS) {
    for (let l = b.from; l <= b.to; l++) block[l - 1] = b.id;
    const rows = Object.fromEntries(Array.from({ length: b.to - b.from + 1 }, (_, k) => [`l${b.from + k}`, "change" as VizMark]));
    rec.step(
      frame({ rows, column: "block" }),
      `${b.id} is instruction${b.from === b.to ? ` ${b.from}` : `s ${b.from} to ${b.to}`}: from a leader up to the next leader. ${b.from === b.to ? "A block can be a single instruction." : "Once its first instruction runs, all of them run, in order."}`,
      LINES.blocks,
    );
  }
  rec.step(
    { ...frame({ rows: Object.fromEntries(CODE.map((_, i) => [`l${i + 1}`, "settled" as VizMark])), column: "block" }), verdict: { holds: true, text: `${BLOCKS.length} basic blocks from ${CODE.length} instructions` } },
    `${CODE.length} instructions, ${BLOCKS.length} blocks. Inside a block there are no jumps in or out, so the compiler can reason about it as one straight piece of code.`,
  );
  return rec.done();
}

/* ───────────────────────────── The flow graph ───────────────────────────── */

const PLACES: Record<string, [number, number]> = { B1: [40, 6], B2: [40, 34], B3: [40, 60], B4: [72, 86], B5: [12, 86], B6: [84, 34] };

export const NODES: DiagramNode[] = BLOCKS.map((b) => ({ id: b.id, label: b.id, kind: "class", x: PLACES[b.id]![0], y: PLACES[b.id]![1], members: blockCode(CODE, b) }));
export const EDGES: DiagramEdge[] = GRAPH.edges.map((e) => ({ id: `${e.from}-${e.to}`, from: e.from, to: e.to, kind: "uses", label: e.kind === "jump" ? (CODE[BLOCKS.find((b) => b.id === e.from)!.to - 1]!.startsWith("if") ? "true" : "goto") : e.from === "B2" || e.from === "B3" ? "false" : undefined }));

/** The blocks that form the loop: every block from the back edge's target down to its source. */
export const LOOP = ["B2", "B3", "B4", "B5"];

/**
 * Joins the blocks into a flow graph: the blocks first, then each block's way out, one block per step, then the
 * loop the back edge makes.
 *
 * Marks: focus = the block whose exits are drawn; change = its new edges; accent = the loop; settled = the end.
 */
export function recordFlowGraph(): Timeline<DiagramFrame> {
  const rec = createRecorder<DiagramFrame>();
  const shown = new Set<string>();
  const frame = (marks: Record<string, VizMark>): DiagramFrame => ({ ...diagramFrame(NODES, EDGES), marks, hidden: EDGES.filter((e) => !shown.has(e.id)).map((e) => e.id) });
  rec.step(frame({}), `The ${BLOCKS.length} blocks become the nodes of a flow graph. An edge says control can go from the end of one block to the start of another.`);
  for (const b of BLOCKS) {
    const out = EDGES.filter((e) => e.from === b.id);
    const last = CODE[b.to - 1]!;
    for (const e of out) shown.add(e.id);
    const marks: Record<string, VizMark> = { [b.id]: "focus", ...Object.fromEntries(out.flatMap((e) => [[e.id, "change" as VizMark], [e.to, "change" as VizMark]])) };
    const caption =
      out.length === 0
        ? `${b.id} ends with ${last}: control leaves the program, so ${b.id} has no edge out. It is the exit.`
        : last.startsWith("if")
          ? `${b.id} ends with ${last}: two ways out, to ${out.find((e) => e.label === "true")!.to} when the test holds, and on to ${out.find((e) => e.label === "false")!.to} when it does not.`
          : last.startsWith("goto")
            ? `${b.id} ends with ${last}: one edge, to the block that starts at ${jumpTarget(last)}, ${out[0]!.to}. It never falls through.`
            : `${b.id} ends without a jump, so control falls through to the next block, ${out[0]!.to}.`;
    rec.step(frame(marks), caption);
  }
  const back = EDGES.find((e) => e.from === "B5" && e.to === "B2")!;
  rec.step(
    frame({ ...Object.fromEntries(LOOP.map((id) => [id, "accent" as VizMark])), [back.id]: "change" }),
    `B5 → B2 goes back up, to a block that comes earlier: a back edge. B2, B3, B4 and B5 form a loop, with B2, the loop test, as its only entry.`,
  );
  rec.step(
    frame({ ...Object.fromEntries(BLOCKS.map((b) => [b.id, "settled" as VizMark])), ...Object.fromEntries(LOOP.map((id) => [id, "accent" as VizMark])) }),
    `This graph is what the optimizer and the code generator work on. Loops are where programs spend their time, so they are where optimizers look first: 4 * i in B3, for one, changes by exactly 4 per turn.`,
  );
  return rec.done();
}
