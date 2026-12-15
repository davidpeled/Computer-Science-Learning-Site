import { branch, defineTree, type TreeShape, type TreeSpec } from "@cs/visualization";

/**
 * The lesson's little language: whole numbers, + - * / and brackets. Everything the page draws comes from
 * running the code here: the parse tree, the AST, the parser's steps and the evaluator's.
 */

export type Op = "+" | "-" | "*" | "/";

/** An AST node. A bracket never becomes a node: the shape of the tree already says what goes first. */
export type Expr = { kind: "num"; value: number } | { kind: "bin"; op: Op; left: Expr; right: Expr };

/** A message for the reader, with the position (0-based, in characters) where the input went wrong. */
export class ParseError extends Error {
  constructor(
    message: string,
    readonly at: number,
  ) {
    super(message);
  }
}

export interface Token {
  text: string;
  /** Index of the token's first character in the source. */
  at: number;
}

/** The longest number the tree can draw in a node. */
export const MAX_DIGITS = 4;
/** The tree has room for 7 leaves, so 7 numbers at most. */
export const MAX_NUMBERS = 7;

const OPS: readonly string[] = ["+", "-", "*", "/"];
const isOp = (text: string | undefined): text is Op => text !== undefined && OPS.includes(text);
const isNumber = (text: string | undefined): text is string => text !== undefined && /^\d+$/.test(text);

/** Splits the source into numbers, operators and brackets. Spaces only separate tokens. */
export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  const pattern = /\s*(?:(\d+)|([-+*/()]))/y;
  let at = 0;
  while (at < source.length) {
    if (/^\s*$/.test(source.slice(at))) break;
    pattern.lastIndex = at;
    const match = pattern.exec(source);
    if (!match) {
      const bad = source.slice(at).trimStart()[0]!;
      throw new ParseError(`"${bad}" is not part of this language: use whole numbers, + - * / and brackets.`, source.indexOf(bad, at));
    }
    const text = match[1] ?? match[2]!;
    const start = pattern.lastIndex - text.length;
    if (match[1] && text.length > MAX_DIGITS) throw new ParseError(`Numbers have ${MAX_DIGITS} digits at most here, so that they fit in a node.`, start);
    tokens.push({ text, at: start });
    at = pattern.lastIndex;
  }
  if (tokens.filter((token) => isNumber(token.text)).length > MAX_NUMBERS) {
    throw new ParseError(`Use ${MAX_NUMBERS} numbers at most, so that the tree fits on the page.`, 0);
  }
  return tokens;
}

/** A cursor over the tokens, with the error messages every parser here shares. */
class Cursor {
  private pos = 0;
  constructor(
    private readonly tokens: Token[],
    private readonly length: number,
  ) {}
  peek(): string | undefined {
    return this.tokens[this.pos]?.text;
  }
  next(): string {
    const token = this.tokens[this.pos++];
    if (!token) throw new ParseError("The expression ends too early: a number or ( is missing at the end.", this.length);
    return token.text;
  }
  /** The next token must be a number or an opening bracket. */
  expectOperand(): void {
    const token = this.tokens[this.pos];
    if (!token) throw new ParseError("The expression ends too early: a number or ( is missing at the end.", this.length);
    if (!isNumber(token.text) && token.text !== "(") throw new ParseError(`Expected a number or ( here, not ${token.text}.`, token.at);
  }
  expectClose(): void {
    const token = this.tokens[this.pos];
    if (token?.text !== ")") throw new ParseError("A ( is never closed: add the missing ).", token?.at ?? this.length);
    this.pos++;
  }
  end(): void {
    const token = this.tokens[this.pos];
    if (!token) return;
    if (token.text === ")") throw new ParseError("This ) has no ( to close.", token.at);
    throw new ParseError(`Expected an operator here, not ${token.text}.`, token.at);
  }
}

/* ─────────────────────── The recursive descent parser ─────────────────────── */

export type Rule = "parseExpr" | "parseTerm" | "parseFactor";

/** What the parser does, in order. The lesson's player makes one step of each. */
export type ParseEvent =
  | { kind: "num"; node: Expr }
  | { kind: "op"; op: Op; rule: Rule; left: Expr }
  | { kind: "open" }
  | { kind: "close"; node: Expr }
  | { kind: "bin"; node: Extract<Expr, { kind: "bin" }>; rule: Rule };

/**
 * The parser shown on the page (./source.ts), one function per grammar rule:
 *
 *   Expr   → Term (("+" | "-") Term)*
 *   Term   → Factor (("*" | "/") Factor)*
 *   Factor → number | "(" Expr ")"
 *
 * Each loop folds to the left, so 1 - 2 - 3 is (1 - 2) - 3, and * / sit a level below + -, so they bind tighter.
 */
export function parse(source: string, on: (event: ParseEvent) => void = () => {}): Expr {
  const cursor = new Cursor(tokenize(source), source.length);

  const loop = (rule: Rule, ops: readonly Op[], operand: () => Expr): Expr => {
    let left = operand();
    for (let op = cursor.peek(); isOp(op) && ops.includes(op); op = cursor.peek()) {
      cursor.next();
      on({ kind: "op", op, rule, left });
      const right = operand();
      const node = { kind: "bin" as const, op, left, right };
      on({ kind: "bin", node, rule });
      left = node;
    }
    return left;
  };
  const parseExpr = (): Expr => loop("parseExpr", ["+", "-"], parseTerm);
  const parseTerm = (): Expr => loop("parseTerm", ["*", "/"], parseFactor);
  const parseFactor = (): Expr => {
    cursor.expectOperand();
    if (cursor.peek() === "(") {
      cursor.next();
      on({ kind: "open" });
      const inner = parseExpr();
      cursor.expectClose();
      on({ kind: "close", node: inner });
      return inner;
    }
    const node: Expr = { kind: "num", value: Number(cursor.next()) };
    on({ kind: "num", node });
    return node;
  };

  const tree = parseExpr();
  cursor.end();
  return tree;
}

/* ─────────────────── Precedence and grouping, as settings ─────────────────── */

export interface Rules {
  /** "standard": * and / before + and -. "flat": every operator binds the same. */
  precedence: "standard" | "flat";
  /** How operators of the same precedence group: (1 - 2) - 3 or 1 - (2 - 3). */
  grouping: "left" | "right";
}

export const STANDARD: Rules = { precedence: "standard", grouping: "left" };

const level = (op: Op, rules: Rules) => (rules.precedence === "flat" || op === "+" || op === "-" ? 1 : 2);

/**
 * Precedence climbing: the same language with the precedence and grouping as settings. With STANDARD it builds
 * the same tree as `parse` (a test checks it).
 */
export function parseWith(source: string, rules: Rules): Expr {
  const cursor = new Cursor(tokenize(source), source.length);
  const climb = (min: number): Expr => {
    let left = operand();
    for (let op = cursor.peek(); isOp(op) && level(op, rules) >= min; op = cursor.peek()) {
      cursor.next();
      const right = climb(rules.grouping === "left" ? level(op, rules) + 1 : level(op, rules));
      left = { kind: "bin", op, left, right };
    }
    return left;
  };
  const operand = (): Expr => {
    cursor.expectOperand();
    if (cursor.peek() === "(") {
      cursor.next();
      const inner = climb(1);
      cursor.expectClose();
      return inner;
    }
    return { kind: "num", value: Number(cursor.next()) };
  };
  const tree = climb(1);
  cursor.end();
  return tree;
}

/* ──────────────────────────────── Evaluation ──────────────────────────────── */

export type EvalEvent = { kind: "enter"; node: Expr } | { kind: "value"; node: Expr; value: number; left?: number; right?: number };

/** Walks the tree children first: a node's value needs its children's values. */
export function evaluate(node: Expr, on: (event: EvalEvent) => void = () => {}): number {
  if (node.kind === "num") {
    on({ kind: "value", node, value: node.value });
    return node.value;
  }
  on({ kind: "enter", node });
  const left = evaluate(node.left, on);
  const right = evaluate(node.right, on);
  const value = apply(node.op, left, right);
  on({ kind: "value", node, value, left, right });
  return value;
}

export function apply(op: Op, left: number, right: number): number {
  switch (op) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return left / right;
  }
}

/** A value short enough for a badge: whole numbers as they are, fractions to two places, ÷ 0 as ∞. */
export function formatValue(value: number): string {
  if (Number.isNaN(value)) return "undefined";
  if (!Number.isFinite(value)) return value > 0 ? "∞" : "−∞";
  const rounded = Math.round(value * 100) / 100;
  return (Object.is(rounded, -0) ? 0 : rounded).toString().replace("-", "−");
}

/** The expression with a bracket around every operator node: the grouping the tree stands for. */
export function bracketed(node: Expr, top = true): string {
  if (node.kind === "num") return String(node.value);
  const inner = `${bracketed(node.left, false)} ${node.op} ${bracketed(node.right, false)}`;
  return top ? inner : `(${inner})`;
}

/** The source with single spaces around operators: "2*(3+4)" becomes "2 * (3 + 4)". */
export function spaced(source: string): string {
  return tokenize(source)
    .map((token) => token.text)
    .join(" ")
    .replace(/\( /g, "(")
    .replace(/ \)/g, ")");
}

/* ─────────────────────────────── As trees ─────────────────────────────── */

export const labelOf = (node: Expr): string => (node.kind === "num" ? String(node.value) : node.op);

/** The AST as a tree shape, with an id per node (pre-order: n0 is the root). */
export function astTree(root: Expr): { shape: TreeShape; ids: Map<Expr, string> } {
  const ids = new Map<Expr, string>();
  const spec = (node: Expr): TreeSpec => {
    const id = `n${ids.size}`;
    ids.set(node, id);
    return node.kind === "num" ? branch(id, labelOf(node)) : branch(id, node.op, spec(node.left), spec(node.right));
  };
  return { shape: defineTree("tree", spec(root)), ids };
}

/**
 * The parse tree (concrete syntax tree) of the left-recursive grammar a textbook writes:
 *
 *   Expr   → Expr + Term | Expr - Term | Term
 *   Term   → Term * Factor | Term / Factor | Factor
 *   Factor → number | ( Expr )
 *
 * Every rule applied is a node, and every token is a leaf, brackets included. Leaves keep the token's own
 * text; ids are p0, p1… in pre-order. `kept` lists the leaves that survive into the AST (numbers and operators).
 */
export function parseTree(source: string): { shape: TreeShape; kept: string[] } {
  const cursor = new Cursor(tokenize(source), source.length);
  let count = 0;
  const node = (label: string, ...children: TreeSpec[]): TreeSpec => branch(`p${count++}`, label, ...children);
  const leaf = (text: string): TreeSpec => node(text);

  const chain = (name: string, ops: readonly Op[], operand: () => TreeSpec): TreeSpec => {
    let tree = { name, children: [operand()] };
    for (let op = cursor.peek(); isOp(op) && ops.includes(op); op = cursor.peek()) {
      cursor.next();
      tree = { name, children: [build(tree), leaf(op), operand()] };
    }
    return build(tree);
  };
  // Ids are assigned after the fact (below), so build only nests the specs.
  const build = (tree: { name: string; children: TreeSpec[] }): TreeSpec => node(tree.name, ...tree.children);
  const expr = (): TreeSpec => chain("Expr", ["+", "-"], term);
  const term = (): TreeSpec => chain("Term", ["*", "/"], factor);
  const factor = (): TreeSpec => {
    cursor.expectOperand();
    if (cursor.peek() === "(") {
      cursor.next();
      const open = leaf("(");
      const inner = expr();
      cursor.expectClose();
      return node("Factor", open, inner, leaf(")"));
    }
    return node("Factor", leaf(cursor.next()));
  };
  const root = expr();
  cursor.end();

  // Renumber in pre-order, so p0 is the root whatever order the specs were made in.
  let next = 0;
  const kept: string[] = [];
  const renumber = (spec: TreeSpec): TreeSpec => {
    const id = `p${next++}`;
    if (spec.children.length === 0 && (isNumber(spec.label) || isOp(spec.label))) kept.push(id);
    return branch(id, spec.label, ...spec.children.map((child) => renumber(child!)));
  };
  return { shape: defineTree("tree", renumber(root)), kept };
}

/** How many nodes a tree has. */
export const sizeOf = (node: Expr): number => (node.kind === "num" ? 1 : 1 + sizeOf(node.left) + sizeOf(node.right));
