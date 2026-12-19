import { createRecorder, treeFrame, type Timeline, type TreeFrame, type TreeShape, type VizMark } from "@cs/visualization";
import { apply, CONNECTIVE_NAME, evaluate, formulaTree, lineOf, show, showAssignment, SYMBOL, tf, type Assignment, type Formula } from "@cs/logic-shared";
import { EVALUATE_SOURCE } from "./source";

const line = (needle: string) => lineOf(EVALUATE_SOURCE, needle);

export const EVAL_LINES = {
  start: line("function evaluate"),
  var: line("return env[f.name];"),
  not: line("return !evaluate(f.arg, env);"),
  enter: line("const left = evaluate(f.left, env);"),
  op: { and: line('if (f.op === "and")'), or: line('if (f.op === "or")'), implies: line('if (f.op === "implies")'), iff: line("return left === right;") },
} as const;

/** Why a connective gave the value it gave, in a few words. */
function because(formula: Formula & { kind: "bin" }, left: boolean, right: boolean): string {
  const value = apply(formula.op, left, right);
  switch (formula.op) {
    case "and":
      return value ? "both sides are true" : left ? "its right side is false" : "its left side is false";
    case "or":
      return value ? (left ? "its left side is true" : "its right side is true") : "both sides are false";
    case "implies":
      return value ? (left ? "the right side is true" : "the left side is false, so the promise is never tested") : "the left side is true and the right side false: the only way to break a promise";
    case "iff":
      return value ? "both sides have the same value" : "the two sides disagree";
  }
}

/** The formula as a tree, the shape the player and "Your turn" draw. */
export const formulaShape = (formula: Formula): TreeShape => formulaTree(formula).shape;

/**
 * The evaluator on `formula` under `env`: one step when it enters a connective, one when a node's value is
 * known. Badges hold the values (T or F), and the strip lists nodes in the order they finish (post-order).
 *
 * Marks: focus = the node being entered; change = the value just found; accent = nodes waiting for a child;
 * settled = nodes with a value.
 */
export function recordEvaluate(formula: Formula, env: Assignment): Timeline<TreeFrame> {
  const { ids } = formulaTree(formula);
  const rec = createRecorder<TreeFrame>();
  const waiting: string[] = [];
  const done: string[] = [];
  const badges: Record<string, string> = {};
  const frame = (current: string | null, mark: VizMark) => {
    const marks: Record<string, VizMark> = {};
    for (const id of done) marks[id] = "settled";
    for (const id of waiting) marks[id] = "accent";
    if (current) marks[current] = mark;
    return treeFrame({ marks, badges: { ...badges }, visited: [...done] });
  };
  const values = new Map<Formula, boolean>();

  rec.step(
    frame(null, "focus"),
    `Evaluate ${show(formula)} with ${showAssignment(env)}. The formula is a tree: each connective is a node, and its operands are its children. A node cannot know its value before its children do.`,
    EVAL_LINES.start,
  );

  const result = evaluate(formula, env, (event) => {
    const node = event.node;
    const id = ids.get(node)!;
    if (event.kind === "enter") {
      if (node.kind === "var" || node.kind === "const") return;
      waiting.push(id);
      rec.step(
        frame(id, "focus"),
        node.kind === "not"
          ? `¬ needs the value of ${show(node.arg)} first, then flips it.`
          : `${SYMBOL[node.op]} (${CONNECTIVE_NAME[node.op]}) needs both sides first: ${show(node.left)} on the left, then ${show(node.right)} on the right.`,
        node.kind === "not" ? EVAL_LINES.not : EVAL_LINES.enter,
      );
      return;
    }
    if (waiting.at(-1) === id) waiting.pop();
    done.push(id);
    badges[id] = tf(event.value);
    values.set(node, event.value);
    if (node.kind === "var") {
      rec.step(frame(id, "change"), `${node.name} is a variable: look it up. It is ${event.value ? "true" : "false"}.`, EVAL_LINES.var);
    } else if (node.kind === "const") {
      rec.step(frame(id, "change"), `${show(node)} is a constant: always ${event.value ? "true" : "false"}.`, EVAL_LINES.var);
    } else if (node.kind === "not") {
      rec.step(frame(id, "change"), `${show(node.arg)} is ${tf(values.get(node.arg)!)}, so ${show(node)} is ${tf(event.value)}.`, EVAL_LINES.not);
    } else {
      const left = values.get(node.left)!;
      const right = values.get(node.right)!;
      rec.step(
        frame(id, "change"),
        `${tf(left)} ${SYMBOL[node.op]} ${tf(right)} is ${tf(event.value)}: ${because(node, left, right)}.`,
        EVAL_LINES.op[node.op],
      );
    }
  });

  const root = ids.get(formula)!;
  const last = formula.kind === "bin" ? EVAL_LINES.op[formula.op] : formula.kind === "not" ? EVAL_LINES.not : EVAL_LINES.var;
  rec.step(
    frame(root, "settled"),
    `The root's value is the formula's value: ${show(formula)} is ${result ? "true" : "false"} when ${showAssignment(env)}. Every node finished after its children, the order a computer evaluates any boolean expression in.`,
    last,
  );
  return rec.done();
}
