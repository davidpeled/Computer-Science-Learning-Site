import { createRecorder, defineTrace, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { show } from "@cs/formal-verification-shared";
import { AT_START, OUTLINE, SWAP, SWAP_CLAIMS, SWAP_LINES, SWAP_SIMPLE, type OutlineLine } from "./proofs";

export const OUTLINE_SHAPE = defineTrace({ output: { label: "Proof outline" } });

const NOT_YET = "{ ? }";

/**
 * The swap proved backwards: each step fills in the claim above one more assignment.
 *
 * Marks: accent = the claim we start from; focus = the assignment being used; change = the claim it gives; settled = the finished proof.
 */
export function recordSwap(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const last = SWAP_LINES.length - 1;
  const known = new Set([0, last]);
  const isCode = (index: number) => index > 0 && index < last && index % 2 === 0;
  const frame = (marks: Record<number, VizMark>, action?: string): TraceFrame => ({
    ...(action && { action: { text: action, mark: "change" as VizMark } }),
    output: { lines: SWAP_LINES.map((line, index) => (isCode(index) || known.has(index) ? line : NOT_YET)), marks },
  });
  rec.step(frame({ 0: "accent", [last]: "accent" }), "Claims are in braces, code is not. Before: x holds some value a and y some value b. After: they have changed places. We want a claim between every two lines, and we fill them in from the bottom.");
  for (let index = SWAP.length - 1; index >= 0; index--) {
    const statement = SWAP[index]!;
    if (statement.kind !== "assign") continue;
    const above = 1 + 2 * index;
    known.add(above);
    const below = SWAP_LINES[above + 2]!;
    rec.step(
      frame({ [above]: "change", [above + 1]: "focus", [above + 2]: "accent" }, "assignment rule"),
      `${index === SWAP.length - 1 ? `After ${statement.name} = ${show(statement.value)}; we need ${below}. That speaks about the new ${statement.name}, and the new ${statement.name} is ${show(statement.value)}. So write ${show(statement.value)} wherever it says ${statement.name}, and you have what is needed before.` : `The same again: replace every ${statement.name} in ${below} by ${show(statement.value)}.`}`,
    );
  }
  rec.step(
    frame({ 0: "focus", 1: "focus" }, "consequence rule"),
    `No code is left between the first two claims, so this is arithmetic: ${show(SWAP_CLAIMS[0]!)} is just ${show(SWAP_SIMPLE)}. That is what we know at the start, so the first claim gives the second.`,
  );
  rec.step(
    { ...frame(Object.fromEntries(SWAP_LINES.map((_, index) => [index, "settled"]))), verdict: { holds: true, text: "Swaps for every a and b" } },
    "Every line has a claim above and below it that its rule connects. We never picked numbers for a and b, so this is a proof for all whole numbers.",
  );
  return rec.done();
}

const ORDER = Object.keys(OUTLINE) as OutlineLine[];
const CODE: readonly OutlineLine[] = ["init", "loop", "add", "next", "close"];

/**
 * A loop proved right, from its specification to the last implication.
 *
 * Marks: accent = the invariant, wherever it is written; focus = what the step uses; change = the claim it adds; settled = the finished proof.
 */
export function recordLoop(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const known = new Set<OutlineLine>(CODE);
  const step = (add: OutlineLine[], use: OutlineLine[], caption: string, action?: string, keep: OutlineLine[] = []) => {
    add.forEach((line) => known.add(line));
    const mark = (lines: OutlineLine[], value: VizMark) => lines.map((line) => [ORDER.indexOf(line), value] as const);
    rec.step(
      {
        ...(action && { action: { text: action, mark: "change" as VizMark } }),
        output: { lines: ORDER.map((line) => (known.has(line) ? OUTLINE[line] : `${OUTLINE[line].startsWith("  ") ? "  " : ""}${NOT_YET}`)), marks: Object.fromEntries([...mark(keep, "accent"), ...mark(use, "focus"), ...mark(add, "change")]) },
      },
      caption,
    );
  };
  step(["pre", "post"], [], "This loop multiplies by adding m again and again. Start with the specification: if n is not negative, then at the end r is m times n.");
  step(["invariant", "again"], ["loop"], "Now the one thing you have to think of yourself, the loop invariant: r is m times the rounds done so far, and i has not passed n. It must hold when the loop starts and at the end of every round.", "choose an invariant");
  step(["inLoop"], ["loop"], "Inside the body we know two things: the invariant, and that the test was true.", "while rule", ["invariant"]);
  step(["afterAdd"], ["next"], "Work backwards from the end of the body. The assignment rule for i = i+1 replaces i by i+1 in the invariant.", "assignment rule", ["again"]);
  step(["beforeAdd"], ["add"], "And r = r+m replaces r by r+m.", "assignment rule");
  step([], ["inLoop", "beforeAdd"], "Two claims meet with no code between them, so the first must give the second. If r = m*i, then r+m = m*i+m, and that is m*(i+1). And i < n means i+1 ≤ n. So a round keeps the invariant.", "consequence rule");
  step([], ["pre", "init", "invariant"], `Does it hold when the loop starts? Put 0 for i and r: ${show(AT_START)}. The first part is always true, and the second is what we were given.`, "assignment rule, twice");
  step(["exit"], ["loop"], "After the loop, the invariant still holds, and the test is false.", "while rule", ["invariant"]);
  step([], ["exit", "post"], "i ≤ n and i ≥ n leave one possibility: i is n. Then r = m*i says r = m*n, which is what we promised.", "consequence rule");
  rec.step(
    { output: { lines: ORDER.map((line) => OUTLINE[line]), marks: Object.fromEntries(ORDER.map((_, index) => [index, "settled"])) }, verdict: { holds: true, text: "Right for every m and every n ≥ 0" } },
    "The proof is as long as the program, not as long as its runs. It covers n = 3 and n = 3,000,000,000 with the same lines.",
  );
  return rec.done();
}
