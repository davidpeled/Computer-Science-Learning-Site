import { branch, childIds, defineTree, nodeMap, type TreeShape } from "@cs/visualization";
import { apply, type Op } from "./syntax";

/**
 * A two-line program as an AST: statements are nodes too.
 *
 *   if (x > 3) y = x * 2;
 *   else y = 0;
 *
 * Node kinds, read from the label: "if" (condition, then, else), "=" (target name, value), an operator
 * (left, right), a number, or a name.
 */
export const PROGRAM_SOURCE = "if (x > 3) y = x * 2;\nelse y = 0;";

export const PROGRAM: TreeShape = defineTree(
  "tree",
  branch(
    "if",
    "if",
    branch("cond", ">", branch("x1", "x"), branch("three", "3")),
    branch("then", "=", branch("y1", "y"), branch("times", "*", branch("x2", "x"), branch("two", "2"))),
    branch("else", "=", branch("y2", "y"), branch("zero", "0")),
  ),
);

/** What x holds before the program runs. */
export const START_ENV: Readonly<Record<string, number>> = { x: 5 };

export type Value = number | boolean;

export type RunEvent =
  | { kind: "enter"; id: string }
  | { kind: "value"; id: string; value: Value; name?: string }
  | { kind: "branch"; id: string; taken: string; skipped: string; condition: boolean }
  | { kind: "assign"; id: string; name: string; value: Value };

const isNumberLabel = (label: string) => /^\d+$/.test(label);
const ARITHMETIC: readonly string[] = ["+", "-", "*", "/"];

/** A tree-walking interpreter over the shape: it runs a statement node, or works out an expression node's value. */
export function run(shape: TreeShape, env: Record<string, number | boolean>, on: (event: RunEvent) => void = () => {}): void {
  const nodes = nodeMap(shape);
  const kids = (id: string) => childIds(nodes.get(id)!);

  const value = (id: string): Value => {
    const label = nodes.get(id)!.label;
    if (isNumberLabel(label)) {
      on({ kind: "value", id, value: Number(label) });
      return Number(label);
    }
    const [left, right] = kids(id);
    if (left === undefined || right === undefined) {
      if (!(label in env)) throw new Error(`${label} has no value yet.`);
      on({ kind: "value", id, value: env[label]!, name: label });
      return env[label]!;
    }
    on({ kind: "enter", id });
    const a = Number(value(left));
    const b = Number(value(right));
    const result = label === ">" ? a > b : label === "<" ? a < b : ARITHMETIC.includes(label) ? apply(label as Op, a, b) : NaN;
    on({ kind: "value", id, value: result });
    return result;
  };

  const exec = (id: string): void => {
    const label = nodes.get(id)!.label;
    const [first, second, third] = kids(id);
    on({ kind: "enter", id });
    if (label === "if") {
      const condition = Boolean(value(first!));
      const [taken, skipped] = condition ? [second!, third!] : [third!, second!];
      on({ kind: "branch", id, taken, skipped, condition });
      exec(taken);
      return;
    }
    if (label === "=") {
      const name = nodes.get(first!)!.label;
      const result = value(second!);
      env[name] = result;
      on({ kind: "assign", id, name, value: result });
      return;
    }
    throw new Error(`${label} is not a statement.`);
  };

  exec(shape.nodes[0]!.id);
}
