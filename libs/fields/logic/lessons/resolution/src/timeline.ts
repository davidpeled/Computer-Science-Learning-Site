import { createRecorder, defineTree, treeFrame, type Timeline, type TreeFrame, type TreeShape, type TreeSpec, type VizMark } from "@cs/visualization";
import { lineOf, showClause, showLiteral, type Clause } from "@cs/logic-shared";
import { resolve } from "./resolve";
import { RESOLVE_SOURCE } from "./source";

const line = (needle: string) => lineOf(RESOLVE_SOURCE, needle);
export const RESOLVE_LINES = {
  start: line("// From (a ∨ x)"),
  clash: line("const clash = left.filter"),
  keep: line("if (l.name !== x && !seen) result.push(l);"),
  done: line("return result;"),
} as const;

export interface Proof {
  /** Every clause: the premises, then each resolvent in the order it was derived. */
  clauses: Clause[];
  /** For each resolvent, the two clauses it came from and the variable that cancelled. */
  steps: { left: number; right: number; on: string }[];
  shape: TreeShape;
}

/**
 * Runs the proof: resolves each pair in turn and checks the rule applies. The proof drawn as a tree: each
 * resolvent sits above the two clauses it came from, so the empty clause, derived last, is the root.
 */
export function buildProof(premises: readonly Clause[], pairs: readonly (readonly [number, number])[]): Proof {
  const clauses: Clause[] = [...premises];
  const steps: Proof["steps"] = [];
  for (const [left, right] of pairs) {
    const result = resolve(clauses[left]!, clauses[right]!);
    if (!result) throw new Error(`${showClause(clauses[left]!)} and ${showClause(clauses[right]!)} do not resolve.`);
    clauses.push(result.clause);
    steps.push({ left, right, on: result.on.name });
  }
  const spec = (index: number): TreeSpec => {
    const step = steps[index - premises.length];
    return { id: `c${index}`, label: showClause(clauses[index]!, true), children: step ? [spec(step.left), spec(step.right)] : [] };
  };
  return { clauses, steps, shape: defineTree("tree", spec(clauses.length - 1)) };
}

/**
 * The proof, one resolution at a time: the two clauses that clash, then the clause they give.
 *
 * Marks: accent = the negated goal; focus = the two clauses being resolved; change = the clause just derived;
 * settled = clauses already used, and at the end the whole proof.
 */
export function recordProof(premises: readonly Clause[], pairs: readonly (readonly [number, number])[], goal: string): Timeline<TreeFrame> {
  const proof = buildProof(premises, pairs);
  const { clauses, steps } = proof;
  const rec = createRecorder<TreeFrame>();
  const derived = new Set<number>();
  const used = new Set<number>();
  const badges: Record<string, string> = {};
  premises.forEach((_, index) => (badges[`c${index}`] = index === premises.length - 1 ? "goal" : "given"));
  const frame = (current: Record<number, VizMark>) => {
    const marks: Record<string, VizMark> = { [`c${premises.length - 1}`]: "accent" };
    for (const index of used) marks[`c${index}`] = "settled";
    for (const [index, mark] of Object.entries(current)) marks[`c${index}`] = mark;
    const hidden = clauses.map((_, index) => index).filter((index) => index >= premises.length && !derived.has(index));
    return treeFrame({ marks, badges: { ...badges }, hidden: hidden.map((index) => `c${index}`) });
  };

  rec.step(
    frame({}),
    `To prove ${goal}, assume it is false and show that leads to a contradiction. The clauses are the facts, plus the negated goal ${showClause(premises.at(-1)!)}. If they can all be true together, ${goal} does not follow; if they cannot, it does.`,
    RESOLVE_LINES.start,
  );

  steps.forEach((step, n) => {
    const index = premises.length + n;
    const left = clauses[step.left]!;
    const right = clauses[step.right]!;
    const lit = left.find((l) => l.name === step.on)!;
    const empty = clauses[index]!.length === 0;
    rec.step(
      frame({ [step.left]: "focus", [step.right]: "focus" }),
      `${showClause(left)} and ${showClause(right)} clash on ${step.on}: ${showLiteral(lit)} in one, ${showLiteral({ ...lit, negated: !lit.negated })} in the other. ${
        empty ? "They say opposite things and nothing else, so they cannot both be true." : `Since ${step.on} is either true or false, what is left of one clause or the other must hold.`
      }`,
      RESOLVE_LINES.clash,
    );
    derived.add(index);
    used.add(step.left);
    used.add(step.right);
    badges[`c${index}`] = `on ${step.on}`;
    const result = clauses[index]!;
    rec.step(
      frame({ [index]: "change" }),
      result.length === 0
        ? `Cancel ${step.on}, and nothing is left: the empty clause □. It has no literal that could be true, so it is false under every assignment.`
        : `Cancel ${step.on} and keep everything else: ${showClause(result)}. It follows from the two clauses, so add it to the list.`,
      result.length === 0 ? RESOLVE_LINES.done : RESOLVE_LINES.keep,
    );
  });

  for (const index of derived) used.add(index);
  rec.step(
    frame(Object.fromEntries(clauses.map((_, index) => [index, "settled" as VizMark]))),
    `The facts and ¬${goal} together imply □, something false. So they cannot all be true: if the facts hold, ${goal} must too. ${steps.length} resolutions proved it, without a truth table.`,
    RESOLVE_LINES.done,
  );
  return rec.done();
}
