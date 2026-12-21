import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { defineTrace, flowGraph, lineOf, SUM_POSITIVE, useDef, type Block, type TraceFrame, type TraceShape } from "@cs/compilation-shared";
import { LIVENESS_SOURCE } from "./source";

export const CODE = SUM_POSITIVE;
const GRAPH = flowGraph(CODE);
export const BLOCKS: Block[] = GRAPH.blocks;
export const SUCC = new Map(BLOCKS.map((b) => [b.id, GRAPH.edges.filter((e) => e.from === b.id).map((e) => e.to)]));
const USE_DEF = new Map(BLOCKS.map((b) => [b.id, useDef(CODE, b)]));

export const SHAPE: TraceShape = defineTrace({
  table: {
    label: "Live variables",
    corner: "",
    columns: [
      { id: "use", label: "use" },
      { id: "def", label: "def" },
      { id: "succ", label: "successors" },
      { id: "out", label: "OUT" },
      { id: "in", label: "IN" },
    ],
    rows: BLOCKS.map((b) => ({ id: b.id, label: b.id })),
  },
});

const line = (needle: string) => lineOf(LIVENESS_SOURCE, needle);
export const LINES = {
  init: [line("const IN = new Map"), line("const OUT = new Map")],
  out: line("// OUT = IN"),
  in: line("// IN = use"),
  loop: line("while (changed)"),
} as const;

const show = (set: Iterable<string>) => [...set].sort().join(", ") || "∅";
const and = (vs: string[]) => (vs.length <= 1 ? vs.join("") : `${vs.slice(0, -1).join(", ")} and ${vs.at(-1)}`);

export interface Visit {
  round: number;
  block: string;
  out: Set<string>;
  in: Set<string>;
  grew: string[];
}

/** Runs the round-robin liveness analysis backward over the blocks, reporting each block's visit. */
export function liveness(on: (visit: Visit) => void = () => {}): { IN: Map<string, Set<string>>; OUT: Map<string, Set<string>>; rounds: number } {
  const IN = new Map(BLOCKS.map((b) => [b.id, new Set<string>()]));
  const OUT = new Map(BLOCKS.map((b) => [b.id, new Set<string>()]));
  let changed = true;
  let rounds = 0;
  while (changed) {
    changed = false;
    rounds++;
    for (const b of [...BLOCKS].reverse()) {
      const { use, def } = USE_DEF.get(b.id)!;
      const out = new Set(SUCC.get(b.id)!.flatMap((s) => [...IN.get(s)!]));
      const inn = new Set([...use, ...[...out].filter((v) => !def.has(v))]);
      const grew = [...inn].filter((v) => !IN.get(b.id)!.has(v)).sort();
      if (grew.length || out.size !== OUT.get(b.id)!.size) changed = true;
      OUT.set(b.id, out);
      IN.set(b.id, inn);
      on({ round: rounds, block: b.id, out, in: inn, grew });
    }
  }
  return { IN, OUT, rounds };
}

/**
 * Records the analysis: the use and def sets first, then every visit of a block that changes its sets (one step
 * each), and one step for the last round, in which nothing changes.
 *
 * Marks: focus = the block being visited; change = the sets that just grew; accent = the successors whose IN is
 * read; settled = the sets once they are final.
 */
export function recordLiveness(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const IN = new Map<string, Set<string> | undefined>(BLOCKS.map((b) => [b.id, undefined]));
  const OUT = new Map<string, Set<string> | undefined>(BLOCKS.map((b) => [b.id, undefined]));
  let showSets = false;
  const frame = (patch: { rows?: Record<string, VizMark>; cells?: Record<string, VizMark>; columns?: Record<string, VizMark>; action?: TraceFrame["action"]; verdict?: TraceFrame["verdict"] }): TraceFrame => ({
    ...(patch.action && { action: patch.action }),
    table: {
      values: BLOCKS.map((b) => {
        const { use, def } = USE_DEF.get(b.id)!;
        return [showSets ? show(use) : null, showSets ? show(def) : null, SUCC.get(b.id)!.join(", ") || "exit", OUT.get(b.id) ? show(OUT.get(b.id)!) : null, IN.get(b.id) ? show(IN.get(b.id)!) : null];
      }),
      ...(patch.rows && { rowMarks: patch.rows }),
      ...(patch.cells && { cellMarks: patch.cells }),
      ...(patch.columns && { columnMarks: patch.columns }),
    },
    ...(patch.verdict && { verdict: patch.verdict }),
  });

  rec.step(
    frame({}),
    `The blocks of the sum-the-positives loop, with the edges of its flow graph. A variable is live at a point if its current value may still be read later, on some path. The analysis finds, for each block, which variables are live when it starts, IN, and when it ends, OUT.`,
  );
  showSets = true;
  rec.step(
    frame({ columns: { use: "change", def: "change" } }),
    `First, each block on its own. use is what it reads before writing: B3 reads i and the array a. def is what it writes: B3 writes t1 and x. These never change; only IN and OUT are computed.`,
  );
  for (const b of BLOCKS) {
    IN.set(b.id, new Set());
    OUT.set(b.id, new Set());
  }
  rec.step(frame({ columns: { in: "change", out: "change" } }), `Start with every IN and OUT empty: nothing is known to be live yet. The sets will only grow.`, LINES.init);

  const visits: Visit[] = [];
  const result = liveness((visit) => visits.push(visit));
  for (const visit of visits.filter((v) => v.round < result.rounds)) {
    const before = { in: IN.get(visit.block)!, out: OUT.get(visit.block)! };
    const outGrew = [...visit.out].filter((v) => !before.out.has(v)).sort();
    if (!visit.grew.length && !outGrew.length) continue;
    OUT.set(visit.block, new Set(visit.out));
    IN.set(visit.block, new Set(visit.in));
    const succ = SUCC.get(visit.block)!;
    const { use, def } = USE_DEF.get(visit.block)!;
    const killed = [...visit.out].filter((v) => def.has(v)).sort();
    const cells: Record<string, VizMark> = { [`${visit.block}:in`]: visit.grew.length ? "change" : "focus", [`${visit.block}:out`]: outGrew.length ? "change" : "focus" };
    for (const s of succ) cells[`${s}:in`] = "accent";
    const outText = succ.length
      ? `OUT is the union of the IN of its successor${succ.length > 1 ? "s" : ""}, ${and(succ)}: ${show(visit.out)}.`
      : `It is the exit, so nothing is live after it.`;
    const inText = `IN is ${use.size ? `use, ${show(use)}, plus ` : ""}OUT without def${killed.length ? `, which removes ${and(killed)}: written here, so the value from before is not the one read later` : ""}: ${show(visit.in)}.`;
    rec.step(frame({ rows: { [visit.block]: "focus" }, cells, action: { text: `round ${visit.round}: ${visit.block}` } }), `Round ${visit.round}, ${visit.block}. ${outText} ${inText}`, [LINES.out, LINES.in]);
  }
  rec.step(
    frame({
      columns: { in: "settled", out: "settled" },
      action: { text: `round ${result.rounds}: no change` },
      verdict: { holds: true, text: `Fixpoint after ${result.rounds} rounds` },
    }),
    `Round ${result.rounds} visits every block again and nothing grows, so the sets are final. It took more than one round because of the back edge B5 → B2: what is live at the top of the loop, in B2, only reaches B5, B4 and B3 by going around it.`,
    LINES.loop,
  );
  return rec.done();
}
