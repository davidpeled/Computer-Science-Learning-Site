import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import {
  AXIOM_MEANING,
  AXIOMS,
  checkLine,
  deduction,
  defineTruthTable,
  implies,
  instanceOf,
  lineOf,
  proofLineText,
  ruleText,
  showProof,
  TRUTH_NOTE_MAX,
  truthCellKey,
  truthTableFrame,
  type Formula,
  type ProofLine,
  type TruthCell,
  type TruthTableFrame,
  type TruthTableShape,
} from "@cs/logic-shared";
import { CHECK_SOURCE } from "./source";

const line = (needle: string) => lineOf(CHECK_SOURCE, needle);
export const CHECK_LINES = {
  start: line("function checkProof"),
  hyp: line("ok = hypotheses.some"),
  mp: line("const [a, b] = line.from;"),
  axiom: line("ok = instanceOf(AXIOMS[line.rule]"),
  fail: line("if (!ok) return i + 1;"),
  done: line("return null; // every line checks"),
} as const;

/** A proof as a table: the line number, its justification, and the formula itself in the note column. */
export const proofTable = (lines: readonly ProofLine[]): TruthTableShape =>
  defineTruthTable(
    [
      { id: "n", label: "#", input: true },
      { id: "rule", label: "Rule" },
    ],
    lines.length,
    "Formula",
  );

/** "φ = p, ψ = p → p": which formulas the axiom's letters stand for. */
export function letters(lineFormula: Formula, axiom: keyof typeof AXIOMS): string {
  const bound = instanceOf(AXIOMS[axiom], lineFormula)!;
  return Object.entries(bound)
    .map(([name, formula]) => `${name} = ${showProof(formula)}`)
    .join(", ");
}

/**
 * The checker on `lines`, one line at a time: show the line, say why it follows, then settle it. Stops at the
 * first line that does not follow.
 *
 * Marks: focus = the line being checked; accent = the earlier lines modus ponens uses; settled = checked lines;
 * change = a line that does not follow.
 */
export function recordCheck(lines: readonly ProofLine[], hypotheses: readonly Formula[], goal: string): Timeline<TruthTableFrame> {
  const shape = proofTable(lines);
  const rec = createRecorder<TruthTableFrame>();
  const values: TruthCell[][] = lines.map((l, i) => [String(i + 1), ruleText(l.why)]);
  const notes = Object.fromEntries(lines.map((_, i) => [i, proofLineText(lines, i, TRUTH_NOTE_MAX)]));
  const hidden = (upTo: number) => lines.map((_, i) => i).filter((i) => i > upTo);
  const settled: Record<string, VizMark> = {};
  const frame = (upTo: number, extra: Partial<TruthTableFrame> = {}) =>
    truthTableFrame(shape, { values, notes, hiddenRows: hidden(upTo), ...extra, cellMarks: { ...settled, ...extra.cellMarks } });

  rec.step(
    frame(-1),
    `The goal: ${goal}. A proof is a list of formulas, and the checker reads it top to bottom. It never asks whether a line is true, only whether its form is allowed.`,
    CHECK_LINES.start,
  );

  for (const [i, l] of lines.entries()) {
    const reason = checkLine(lines, i, hypotheses);
    const text = showProof(l.formula);
    let caption: string;
    let codeLine: number;
    const rowMarks: Record<number, VizMark> = { [i]: "focus" };
    if (l.why.rule === "hyp") {
      caption = `Line ${i + 1}, ${text}: a hypothesis. A proof may write down any of its assumptions.`;
      codeLine = CHECK_LINES.hyp;
    } else if (l.why.rule === "axiom") {
      const schema = `${l.why.axiom}, ${showProof(AXIOMS[l.why.axiom])} (${AXIOM_MEANING[l.why.axiom]})`;
      caption = reason ? `Line ${i + 1}, ${text}, claims to be an instance of ${schema}.` : `Line ${i + 1} is an instance of ${schema}, with ${letters(l.formula, l.why.axiom)}.`;
      codeLine = CHECK_LINES.axiom;
    } else {
      const [a, b] = l.why.from;
      rowMarks[a - 1] = "accent";
      rowMarks[b - 1] = "accent";
      caption = `Line ${i + 1}, ${text}: modus ponens. Line ${a} is φ and line ${b} is φ → ψ, with ψ = ${text}, so ψ follows.`;
      codeLine = CHECK_LINES.mp;
    }
    if (reason) {
      rec.step(
        frame(i, { rowMarks, cellMarks: { [truthCellKey(i, "rule")]: "change" }, verdict: { holds: false, text: `Line ${i + 1} does not follow` } }),
        `${caption} But it does not check: ${reason}. One bad line and the proof proves nothing.`,
        CHECK_LINES.fail,
      );
      return rec.done();
    }
    rec.step(frame(i, { rowMarks, cellMarks: { [truthCellKey(i, "rule")]: "change" } }), caption, codeLine);
    settled[truthCellKey(i, "n")] = "settled";
    settled[truthCellKey(i, "rule")] = "settled";
  }

  rec.step(
    frame(lines.length - 1, { rowMarks: { [lines.length - 1]: "accent" }, verdict: { holds: true, text: `Proved: ${goal}` } }),
    `Every line checks, so the last line, ${showProof(lines.at(-1)!.formula)}, is proved: ${goal}. A computer checked this without knowing what → means.`,
    CHECK_LINES.done,
  );
  return rec.done();
}

/** The deduction theorem's table: the old proof, and what each of its lines becomes. */
export const deductionTable = (lines: readonly ProofLine[]): TruthTableShape =>
  defineTruthTable(
    [
      { id: "n", label: "#", input: true },
      { id: "line", label: "Line", input: true },
      { id: "rule", label: "Rule", input: true },
      { id: "new", label: "New lines" },
    ],
    lines.length,
    "Becomes",
  );


/**
 * The deduction theorem run on a proof of `lines` from the hypotheses and `a`: each old line φ becomes a → φ,
 * with the new lines that justify it.
 *
 * Marks: focus = the old line being rewritten; change = its new lines; settled = rewritten lines.
 */
export function recordDeduction(lines: readonly ProofLine[], hypotheses: readonly Formula[], a: Formula): Timeline<TruthTableFrame> {
  const shape = deductionTable(lines);
  const { proof, steps } = deduction(lines, a);
  const rec = createRecorder<TruthTableFrame>();
  const values: TruthCell[][] = lines.map((l, i) => [String(i + 1), showProof(l.formula, true), ruleText(l.why), null]);
  const notes: Record<number, string> = {};
  const settled: Record<string, VizMark> = {};
  const hyps = hypotheses.map((h) => showProof(h)).join(", ");
  const target = showProof(lines.at(-1)!.formula);

  rec.step(
    truthTableFrame(shape, { values: values.map((row) => [...row]) }),
    `A proof of ${target} from ${hyps} and ${showProof(a)}. The deduction theorem says that then ${showProof(implies(a, lines.at(-1)!.formula))} has a proof from ${hyps} alone, and the proof of the theorem is a recipe: put “${showProof(a)} →” in front of every line, and repair each one.`,
  );
  for (const [i, step] of steps.entries()) {
    values[i]![3] = step.kind === "self" ? showProof(implies(a, a), true) : step.kind === "hyp" ? "A1+MP" : "A2+MP";
    notes[i] = showProof(implies(a, lines[i]!.formula), true);
    const old = showProof(lines[i]!.formula);
    const caption =
      step.kind === "self"
        ? `Line ${i + 1} is ${showProof(a)} itself, so it becomes ${showProof(implies(a, a))}: paste in the five-line proof from above.`
        : step.kind === "hyp"
          ? `Line ${i + 1}, ${old}, is a hypothesis we keep. Write it, then A1 gives ${old} → (${showProof(a)} → ${old}), and modus ponens gives ${showProof(implies(a, lines[i]!.formula))}: 3 lines.`
          : `Line ${i + 1}, ${old}, came by modus ponens. Its two premises are already rewritten with “${showProof(a)} →” in front, so one instance of A2 and modus ponens twice give ${showProof(implies(a, lines[i]!.formula))}: 3 lines.`;
    rec.step(
      truthTableFrame(shape, {
        values: values.map((row) => [...row]),
        notes: { ...notes },
        rowMarks: { [i]: "focus" },
        cellMarks: { ...settled, [truthCellKey(i, "new")]: "change" },
      }),
      caption,
    );
    settled[truthCellKey(i, "new")] = "settled";
  }
  rec.step(
    truthTableFrame(shape, {
      values: values.map((row) => [...row]),
      notes: { ...notes },
      cellMarks: settled,
      verdict: { holds: true, text: `${hyps} ⊢ ${showProof(proof.at(-1)!.formula)} in ${proof.length} lines` },
    }),
    `The new proof has ${proof.length} lines, every one of them checked by the same checker, and ${showProof(a)} is no longer a hypothesis. That is why mathematicians may say “assume ${showProof(a)}” to prove an implication: the formal proof can always be built.`,
  );
  return rec.done();
}
