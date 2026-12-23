import { childIds, createRecorder, nodeMap, postorder, treeFrame, type Timeline, type TreeFrame, type TreeShape, type VizMark } from "@cs/visualization";
import { defineTruthTable, lineOf, truthCellKey, truthTableFrame, type TruthCell, type TruthTableFrame } from "@cs/logic-shared";
import { LAST } from "./lesson-data";
import { COUNT_SOURCE, SUM_SOURCE } from "./source";

export const SUM_LINES = {
  claim: lineOf(SUM_SOURCE, "Claim P(n)"),
  base: lineOf(SUM_SOURCE, "if (n === 0)"),
  step: lineOf(SUM_SOURCE, "return sumOfOdds(n - 1)"),
} as const;

export const COUNT_LINES = {
  claim: lineOf(COUNT_SOURCE, "// Claim"),
  leaf: lineOf(COUNT_SOURCE, "if (isLeaf(tree))"),
  parts: [lineOf(COUNT_SOURCE, "const l ="), lineOf(COUNT_SOURCE, "const r =")],
  join: lineOf(COUNT_SOURCE, "return { leaves: l.leaves"),
} as const;

/* ─────────────────────────── Over the numbers ──────────────────────── */

/** One row per n: the odd number added, the sum so far, n², and whether they agree. */
export const SUM_TABLE = defineTruthTable(
  [
    { id: "n", label: "n", input: true },
    { id: "odd", label: "add" },
    { id: "sum", label: "sum" },
    { id: "square", label: "n²" },
    { id: "claim", label: "P(n)" },
  ],
  LAST + 1,
  "Why",
);

/**
 * The claim "the first n odd numbers add up to n²", row by row. Each sum is the row above plus one odd number,
 * exactly as the recursive function computes it.
 *
 * Marks: focus = the row being proved; accent = the row above, whose claim is used (the hypothesis);
 * change = the claim just established; settled = rows already proved.
 */
export function recordSum(): Timeline<TruthTableFrame> {
  const rec = createRecorder<TruthTableFrame>();
  const values: TruthCell[][] = Array.from({ length: LAST + 1 }, (_, n) => [String(n), null, null, null, null]);
  const rowMarks: Record<number, VizMark> = {};
  const notes: Record<number, string> = {};
  const frame = (extra: Partial<TruthTableFrame> = {}) => truthTableFrame(SUM_TABLE, { values, rowMarks: { ...rowMarks }, notes, ...extra });

  rec.step(frame(), "The claim P(n): the first n odd numbers add up to n². It is really a list of claims, P(0), P(1), P(2) and so on without end, so no table can check them all.", SUM_LINES.claim);

  let sum = 0;
  values[0] = ["0", "–", "0", "0", sum === 0];
  notes[0] = "base";
  rec.step(
    frame({ rowMarks: { 0: "focus" }, cellMarks: { [truthCellKey(0, "claim")]: "change" } }),
    "The base case, P(0): no numbers add up to 0, and 0² is 0. This one is checked directly, and it uses no other claim.",
    SUM_LINES.base,
  );
  rowMarks[0] = "settled";

  for (let n = 1; n <= LAST; n++) {
    const before = sum;
    const odd = 2 * n - 1;
    sum += odd;
    values[n] = [String(n), String(odd), String(sum), String(n * n), sum === n * n];
    notes[n] = `from P(${n - 1})`;
    rec.step(
      frame({ rowMarks: { ...rowMarks, [n - 1]: "accent", [n]: "focus" }, cellMarks: { [truthCellKey(n, "claim")]: "change" } }),
      `P(${n}) from P(${n - 1}): the sum so far is ${n - 1}² = ${before}, and the next odd number is ${odd}. ${before} + ${odd} = ${sum}, which is ${n}².${n === 1 ? " Nothing was added up from the start again: the row above was enough." : ""}`,
      SUM_LINES.step,
    );
    rowMarks[n] = "settled";
  }

  rec.step(
    frame({ verdict: { holds: true, text: "P(n) holds for every n" } }),
    "Every row used the same argument, so do it once with a letter: if the first n − 1 odd numbers add up to (n − 1)², adding 2n − 1 gives n² − 2n + 1 + 2n − 1 = n². That covers every row below the table too, however far down.",
    SUM_LINES.step,
  );
  return rec.done();
}

/* ─────────────────────────────── Over trees ────────────────────────── */

export interface Count {
  leaves: number;
  inner: number;
}

/** Leaves and inner nodes of every subtree, children before parents, as `count` in the source computes them. */
export function countAll(shape: TreeShape): Map<string, Count> {
  const nodes = nodeMap(shape);
  const counts = new Map<string, Count>();
  for (const id of postorder(shape)) {
    const kids = childIds(nodes.get(id)!).map((kid) => counts.get(kid)!);
    counts.set(id, {
      leaves: kids.length === 0 ? 1 : kids.reduce((total, kid) => total + kid.leaves, 0),
      inner: kids.length === 0 ? 0 : kids.reduce((total, kid) => total + kid.inner, 1),
    });
  }
  return counts;
}

const leavesText = (n: number) => `${n} ${n === 1 ? "leaf" : "leaves"}`;

/**
 * "One more leaf than inner nodes", proved subtree by subtree. A badge "3 : 2" is 3 leaves and 2 inner nodes.
 *
 * Marks: focus = the subtree being proved; accent = its two parts, whose claims are used; settled = proved.
 */
export function recordTree(shape: TreeShape): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const nodes = nodeMap(shape);
  const counts = countAll(shape);
  const label = (id: string) => nodes.get(id)!.label;
  const marks: Record<string, VizMark> = {};
  const badges: Record<string, string> = {};
  const visited: string[] = [];

  rec.step(
    treeFrame(),
    "The claim: a tree whose nodes have two children or none has one more leaf than inner nodes. There is no n to count up here. Instead, every tree is a leaf, or a node with two smaller trees under it.",
    COUNT_LINES.claim,
  );

  for (const id of postorder(shape)) {
    const kids = childIds(nodes.get(id)!);
    const { leaves, inner } = counts.get(id)!;
    badges[id] = `${leaves} : ${inner}`;
    visited.push(id);
    const now = { ...marks, ...Object.fromEntries(kids.map((kid) => [kid, "accent" as const])), [id]: "focus" as const };
    if (kids.length === 0) {
      rec.step(
        treeFrame({ marks: now, badges: { ...badges }, visited: [...visited] }),
        `${label(id)} is a leaf, the base case: 1 leaf and 0 inner nodes, written 1 : 0. One more leaf than inner nodes.`,
        COUNT_LINES.leaf,
      );
    } else {
      const [l, r] = kids.map((kid) => counts.get(kid)!) as [Count, Count];
      rec.step(
        treeFrame({ marks: now, badges: { ...badges }, visited: [...visited] }),
        `${label(id)} joins ${label(kids[0]!)} and ${label(kids[1]!)}, and the claim is known for both. Each has one spare leaf, so together they have two. ${label(id)} itself is one more inner node, which uses up one: ${leavesText(l.leaves + r.leaves)}, ${inner} inner.`,
        [...COUNT_LINES.parts, COUNT_LINES.join],
      );
    }
    marks[id] = "settled";
  }

  const root = counts.get(shape.nodes[0]!.id)!;
  rec.step(
    treeFrame({ marks: { ...marks }, badges: { ...badges }, visited: [...visited] }),
    `The whole tree has ${root.leaves} leaves and ${root.inner} inner nodes. The argument never looked at the shape of the parts, only at the claim about them, so it holds for every such tree, lopsided or balanced.`,
    COUNT_LINES.join,
  );
  return rec.done();
}
