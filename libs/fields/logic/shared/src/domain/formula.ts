import { defineTree, type TreeShape, type TreeSpec } from "@cs/visualization";

/**
 * Propositional formulas: variables joined by ¬ ∧ ∨ → ↔. One parser, one printer and one evaluator for
 * every lesson of the field, so the formula a lesson draws is the formula it evaluates.
 */
export type BinaryOp = "and" | "or" | "implies" | "iff";

export type Formula =
  | { kind: "var"; name: string }
  | { kind: "const"; value: boolean }
  | { kind: "not"; arg: Formula }
  | { kind: "bin"; op: BinaryOp; left: Formula; right: Formula };

export const SYMBOL: Record<BinaryOp | "not", string> = { not: "¬", and: "∧", or: "∨", implies: "→", iff: "↔" };

/** The connective's name in words, for captions. */
export const CONNECTIVE_NAME: Record<BinaryOp | "not", string> = { not: "not", and: "and", or: "or", implies: "implies", iff: "if and only if" };

/** Builders, so lessons can write formulas as code: and(v("p"), not(v("q"))). */
export const v = (name: string): Formula => ({ kind: "var", name });
export const not = (arg: Formula): Formula => ({ kind: "not", arg });
export const and = (left: Formula, right: Formula): Formula => ({ kind: "bin", op: "and", left, right });
export const or = (left: Formula, right: Formula): Formula => ({ kind: "bin", op: "or", left, right });
export const implies = (left: Formula, right: Formula): Formula => ({ kind: "bin", op: "implies", left, right });
export const iff = (left: Formula, right: Formula): Formula => ({ kind: "bin", op: "iff", left, right });

/* ─────────────────────────────── Parsing ───────────────────────────── */

export class FormulaError extends Error {}

/** The most variables a reader's formula may use: 4 variables make a 16-row table. */
export const MAX_VARIABLES = 4;

type Token = { kind: "var"; name: string } | { kind: "const"; value: boolean } | { kind: "op"; op: BinaryOp | "not" } | { kind: "(" } | { kind: ")" };

const OPERATORS: [string, BinaryOp | "not"][] = [
  ["<->", "iff"],
  ["<=>", "iff"],
  ["↔", "iff"],
  ["->", "implies"],
  ["=>", "implies"],
  ["→", "implies"],
  ["&&", "and"],
  ["||", "or"],
  ["∧", "and"],
  ["&", "and"],
  ["∨", "or"],
  ["|", "or"],
  ["¬", "not"],
  ["!", "not"],
  ["~", "not"],
];
const WORDS: Record<string, BinaryOp | "not"> = { and: "and", or: "or", not: "not", implies: "implies", iff: "iff" };

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const rest = source.slice(i);
    const space = /^\s+/.exec(rest);
    if (space) {
      i += space[0].length;
      continue;
    }
    if (rest[0] === "(" || rest[0] === ")") {
      tokens.push({ kind: rest[0] });
      i++;
      continue;
    }
    const symbol = OPERATORS.find(([text]) => rest.startsWith(text));
    if (symbol) {
      tokens.push({ kind: "op", op: symbol[1] });
      i += symbol[0].length;
      continue;
    }
    if (rest[0] === "⊤" || rest[0] === "⊥") {
      tokens.push({ kind: "const", value: rest[0] === "⊤" });
      i++;
      continue;
    }
    const word = /^[A-Za-z][A-Za-z0-9_]*/.exec(rest);
    if (word) {
      const lower = word[0].toLowerCase();
      if (WORDS[lower]) tokens.push({ kind: "op", op: WORDS[lower] });
      else if (lower === "true" || lower === "false") tokens.push({ kind: "const", value: lower === "true" });
      else if (word[0].length > 6) throw new FormulaError(`"${word[0]}" is a long name: use a short variable such as p, q or r.`);
      else tokens.push({ kind: "var", name: word[0] });
      i += word[0].length;
      continue;
    }
    throw new FormulaError(`"${rest[0]}" is not part of a formula. Use letters for variables and ¬ ∧ ∨ → ↔ (or ! & | -> <->).`);
  }
  return tokens;
}

/** Binding strength, tightest last: ↔ < → < ∨ < ∧ < ¬. */
const LEVELS: BinaryOp[] = ["iff", "implies", "or", "and"];

/**
 * Parses a formula. ¬ binds tightest, then ∧, ∨, → and ↔. → groups to the right (p → q → r is p → (q → r)),
 * the others to the left. ASCII works too: ! & | -> <->, and the words not, and, or.
 */
export function parseFormula(source: string): Formula {
  const tokens = tokenize(source);
  if (tokens.length === 0) throw new FormulaError("Type a formula, such as p → q.");
  let at = 0;
  const peek = () => tokens[at];

  const level = (depth: number): Formula => {
    if (depth === LEVELS.length) return unary();
    const op = LEVELS[depth]!;
    const left = level(depth + 1);
    const next = peek();
    if (next?.kind !== "op" || next.op !== op) return left;
    at++;
    if (op === "implies") return { kind: "bin", op, left, right: level(depth) };
    let node: Formula = { kind: "bin", op, left, right: level(depth + 1) };
    for (let more = peek(); more?.kind === "op" && more.op === op; more = peek()) {
      at++;
      node = { kind: "bin", op, left: node, right: level(depth + 1) };
    }
    return node;
  };

  const unary = (): Formula => {
    const token = peek();
    if (!token) throw new FormulaError("The formula stops too early: something is missing at the end.");
    at++;
    if (token.kind === "op" && token.op === "not") return { kind: "not", arg: unary() };
    if (token.kind === "var") return { kind: "var", name: token.name };
    if (token.kind === "const") return { kind: "const", value: token.value };
    if (token.kind === "(") {
      const inner = level(0);
      if (peek()?.kind !== ")") throw new FormulaError("A ( is never closed: add the missing ).");
      at++;
      return inner;
    }
    if (token.kind === ")") throw new FormulaError("A ) comes before anything it could close.");
    throw new FormulaError(`${SYMBOL[token.op]} needs something on its left.`);
  };

  const formula = level(0);
  const extra = peek();
  if (extra) throw new FormulaError(extra.kind === ")" ? "There is a ) too many." : "Two parts are side by side with no connective between them.");
  return formula;
}

/* ─────────────────────────────── Printing ──────────────────────────── */

/**
 * The formula in standard notation. A binary part is bracketed inside a different connective, even when
 * precedence would allow leaving the brackets out: (p ∧ q) ∨ r reads more easily than p ∧ q ∨ r.
 */
export function show(formula: Formula, compact = false): string {
  const gap = compact ? "" : " ";
  const inner = (part: Formula, parent: BinaryOp, side: "left" | "right"): string => {
    const text = show(part, compact);
    if (part.kind !== "bin") return text;
    const same = part.op === parent && (parent === "and" || parent === "or" || (parent === "implies" && side === "right"));
    return same ? text : `(${text})`;
  };
  switch (formula.kind) {
    case "var":
      return formula.name;
    case "const":
      return formula.value ? "⊤" : "⊥";
    case "not":
      return formula.arg.kind === "bin" ? `¬(${show(formula.arg, compact)})` : `¬${show(formula.arg, compact)}`;
    case "bin":
      return `${inner(formula.left, formula.op, "left")}${gap}${SYMBOL[formula.op]}${gap}${inner(formula.right, formula.op, "right")}`;
  }
}

/* ────────────────────────────── Evaluating ─────────────────────────── */

export type Assignment = Readonly<Record<string, boolean>>;

/** What one connective does to its inputs. The single source of every truth table on the site. */
export function apply(op: BinaryOp, left: boolean, right: boolean): boolean {
  switch (op) {
    case "and":
      return left && right;
    case "or":
      return left || right;
    case "implies":
      return !left || right;
    case "iff":
      return left === right;
  }
}

export type EvalEvent = { kind: "enter"; node: Formula } | { kind: "value"; node: Formula; value: boolean };

/** The formula's value under `env`. Every node reports when it is entered and when its value is known (post-order). */
export function evaluate(formula: Formula, env: Assignment, onEvent?: (event: EvalEvent) => void): boolean {
  onEvent?.({ kind: "enter", node: formula });
  let value: boolean;
  switch (formula.kind) {
    case "var":
      if (!(formula.name in env)) throw new Error(`No value for ${formula.name}.`);
      value = env[formula.name]!;
      break;
    case "const":
      value = formula.value;
      break;
    case "not":
      value = !evaluate(formula.arg, env, onEvent);
      break;
    case "bin":
      value = apply(formula.op, evaluate(formula.left, env, onEvent), evaluate(formula.right, env, onEvent));
      break;
  }
  onEvent?.({ kind: "value", node: formula, value });
  return value;
}

/** The variables of a formula, in alphabetical order: the input columns of its truth table. */
export function variablesOf(formula: Formula): string[] {
  const names = new Set<string>();
  const walk = (part: Formula): void => {
    if (part.kind === "var") names.add(part.name);
    else if (part.kind === "not") walk(part.arg);
    else if (part.kind === "bin") {
      walk(part.left);
      walk(part.right);
    }
  };
  walk(formula);
  return [...names].sort();
}

/**
 * Every assignment of `variables`, counting in binary from all false to all true: F F, F T, T F, T T.
 * The first variable changes slowest.
 */
export function assignments(variables: readonly string[]): Assignment[] {
  return Array.from({ length: 2 ** variables.length }, (_, row) =>
    Object.fromEntries(variables.map((name, index) => [name, ((row >> (variables.length - 1 - index)) & 1) === 1])),
  );
}

/** The parts of a formula that have a connective, inner ones first, without repeats: the columns of a truth table. */
export function subformulas(formula: Formula): Formula[] {
  const out: Formula[] = [];
  const seen = new Set<string>();
  const walk = (part: Formula): void => {
    if (part.kind === "var" || part.kind === "const") return;
    if (part.kind === "not") walk(part.arg);
    else {
      walk(part.left);
      walk(part.right);
    }
    const text = show(part);
    if (seen.has(text)) return;
    seen.add(text);
    out.push(part);
  };
  walk(formula);
  return out;
}

/** How many nodes the formula's tree has. */
export function sizeOf(formula: Formula): number {
  if (formula.kind === "not") return 1 + sizeOf(formula.arg);
  if (formula.kind === "bin") return 1 + sizeOf(formula.left) + sizeOf(formula.right);
  return 1;
}

export type Verdict = "tautology" | "contradiction" | "contingent";

/** Valid in every row, in none, or in some. */
export function classify(formula: Formula): Verdict {
  const values = assignments(variablesOf(formula)).map((env) => evaluate(formula, env));
  return values.every(Boolean) ? "tautology" : values.some(Boolean) ? "contingent" : "contradiction";
}

/** True when two formulas agree on every assignment of the variables of both. */
export function equivalent(a: Formula, b: Formula): boolean {
  const names = [...new Set([...variablesOf(a), ...variablesOf(b)])].sort();
  return assignments(names).every((env) => evaluate(a, env) === evaluate(b, env));
}

/** "T" or "F", the way the tables write a truth value. */
export const tf = (value: boolean) => (value ? "T" : "F");

/** "p = T, q = F", for captions. */
export const showAssignment = (env: Assignment, names = Object.keys(env)) => names.map((name) => `${name} = ${tf(env[name]!)}`).join(", ");

/* ───────────────────────────── As a tree ───────────────────────────── */

/** The formula drawn as a tree (the shared tree renderer), with the id of every node. */
export function formulaTree(formula: Formula): { shape: TreeShape; ids: Map<Formula, string> } {
  const ids = new Map<Formula, string>();
  let next = 0;
  const spec = (part: Formula): TreeSpec => {
    const id = `n${next++}`;
    ids.set(part, id);
    switch (part.kind) {
      case "var":
        return { id, label: part.name, children: [] };
      case "const":
        return { id, label: part.value ? "⊤" : "⊥", children: [] };
      case "not":
        return { id, label: "¬", children: [spec(part.arg)] };
      case "bin":
        return { id, label: SYMBOL[part.op], children: [spec(part.left), spec(part.right)] };
    }
  };
  return { shape: defineTree("tree", spec(formula)), ids };
}
