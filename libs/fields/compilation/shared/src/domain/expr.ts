import { branch, defineTree, type TreeShape, type TreeSpec } from "@cs/visualization";

/**
 * A small statement language the translation and back-end lessons share: assignments of arithmetic expressions,
 * such as the textbook's running example `position = initial + rate * 60`.
 *
 *     stmt → id = expr
 *     expr → expr + term | expr - term | term
 *     term → term * unary | term / unary | unary
 *     unary → - unary | ( expr ) | id | num
 *
 * Every node gets an id ("n0", "n1", …, in preorder), so a lesson can mark it in the shared tree renderer.
 */
export type TokenKind = "id" | "num" | "op" | "(" | ")" | "=";

export interface Token {
  kind: TokenKind;
  text: string;
}

export type BinaryOp = "+" | "-" | "*" | "/";

/** The tokens a node covers, by index, inclusive: set by the parser, so a lesson can bracket the source. */
export type Span = [from: number, to: number];

export type Expr =
  | { id: string; kind: "num"; text: string; value: number; span?: Span }
  | { id: string; kind: "id"; name: string; span?: Span }
  | { id: string; kind: "neg"; arg: Expr; span?: Span }
  | { id: string; kind: "bin"; op: BinaryOp; left: Expr; right: Expr; span?: Span };

export interface Assignment {
  id: string;
  target: { id: string; name: string };
  value: Expr;
}

export class SyntaxError extends Error {}

/** Splits a statement into tokens: identifiers, numbers (with an optional fraction), the operators and parentheses. */
export function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  const pattern = /\s*(?:([A-Za-z_][A-Za-z0-9_]*)|(\d+(?:\.\d+)?)|([-+*/])|([()=]))/y;
  let at = 0;
  while (at < source.length) {
    if (/^\s*$/.test(source.slice(at))) break;
    pattern.lastIndex = at;
    const m = pattern.exec(source);
    if (!m) throw new SyntaxError(`Unexpected "${source.slice(at).trim()[0]}" at position ${at + 1}.`);
    if (m[1]) tokens.push({ kind: "id", text: m[1] });
    else if (m[2]) tokens.push({ kind: "num", text: m[2] });
    else if (m[3]) tokens.push({ kind: "op", text: m[3] });
    else tokens.push({ kind: m[4] as "(" | ")" | "=", text: m[4]! });
    at = pattern.lastIndex;
  }
  return tokens;
}

/** Parses one assignment. Node ids are given in preorder: the statement is "n0", its target "n1", and so on. */
export function parseAssignment(source: string): Assignment {
  const tokens = tokenize(source);
  let pos = 0;
  let next = 0;
  const fresh = () => `n${next++}`;
  const peek = () => tokens[pos];
  const expect = (kind: TokenKind, text?: string) => {
    const token = tokens[pos];
    if (!token || token.kind !== kind || (text !== undefined && token.text !== text)) throw new SyntaxError(`Expected ${text ?? kind} ${token ? `before "${token.text}"` : "at the end"}.`);
    pos++;
    return token;
  };
  // Preorder ids: a binary node takes its id before its operands are parsed. Left recursion is parsed as a loop,
  // so ids are fixed up afterwards by renumber().
  const unary = (): Expr => {
    const token = peek();
    const from = pos;
    if (token?.kind === "op" && token.text === "-") {
      pos++;
      const arg = unary();
      return { id: "", kind: "neg", arg, span: [from, pos - 1] };
    }
    if (token?.kind === "(") {
      pos++;
      const inner = expr();
      expect(")");
      inner.span = [from, pos - 1];
      return inner;
    }
    if (token?.kind === "id") {
      pos++;
      return { id: "", kind: "id", name: token.text, span: [from, from] };
    }
    if (token?.kind === "num") {
      pos++;
      return { id: "", kind: "num", text: token.text, value: Number(token.text), span: [from, from] };
    }
    throw new SyntaxError(token ? `Unexpected "${token.text}".` : "The expression ends too soon.");
  };
  const level = (ops: string[], operand: () => Expr) => (): Expr => {
    const from = pos;
    let left = operand();
    while (peek()?.kind === "op" && ops.includes(peek()!.text)) {
      const op = tokens[pos++]!.text as BinaryOp;
      const right = operand();
      left = { id: "", kind: "bin", op, left, right, span: [from, pos - 1] };
    }
    return left;
  };
  const term = level(["*", "/"], unary);
  const expr = level(["+", "-"], term);
  const name = expect("id").text;
  expect("=");
  const value = expr();
  if (pos !== tokens.length) throw new SyntaxError(`Unexpected "${tokens[pos]!.text}" after the expression.`);
  const statement: Assignment = { id: fresh(), target: { id: fresh(), name }, value };
  const renumber = (e: Expr): void => {
    e.id = fresh();
    if (e.kind === "neg") renumber(e.arg);
    if (e.kind === "bin") {
      renumber(e.left);
      renumber(e.right);
    }
  };
  renumber(value);
  return statement;
}

/** The expression as code: operators spaced, parentheses only where precedence needs them. */
export function showExpr(e: Expr, parent = 0, right = false): string {
  if (e.kind === "num") return e.text;
  if (e.kind === "id") return e.name;
  if (e.kind === "neg") return `-${showExpr(e.arg, 3)}`;
  const own = e.op === "+" || e.op === "-" ? 1 : 2;
  const text = `${showExpr(e.left, own)} ${e.op} ${showExpr(e.right, own, true)}`;
  return own < parent || (own === parent && right) ? `(${text})` : text;
}

/** The node's own label in a syntax tree: its operator, name or number. */
export function nodeLabel(e: Expr): string {
  return e.kind === "num" ? e.text : e.kind === "id" ? e.name : e.kind === "neg" ? "-" : e.op;
}

/** Every node of the expression, children before their parent (the order a bottom-up pass visits them). */
export function postorder(e: Expr): Expr[] {
  if (e.kind === "bin") return [...postorder(e.left), ...postorder(e.right), e];
  if (e.kind === "neg") return [...postorder(e.arg), e];
  return [e];
}

/** The statement as a syntax tree for the shared tree renderer: "=" on top, the target on its left. */
export function assignmentTree(statement: Assignment): TreeShape {
  const node = (e: Expr): TreeSpec =>
    e.kind === "bin" ? branch(e.id, e.op, node(e.left), node(e.right)) : e.kind === "neg" ? branch(e.id, "-", node(e.arg)) : branch(e.id, nodeLabel(e));
  return defineTree("tree", branch(statement.id, "=", branch(statement.target.id, statement.target.name), node(statement.value)));
}

/** The expression alone as a syntax tree. */
export function exprTree(e: Expr): TreeShape {
  const node = (x: Expr): TreeSpec =>
    x.kind === "bin" ? branch(x.id, x.op, node(x.left), node(x.right)) : x.kind === "neg" ? branch(x.id, "-", node(x.arg)) : branch(x.id, nodeLabel(x));
  return defineTree("tree", node(e));
}

/* ───────────────────────────── Types ───────────────────────────── */

export type BaseType = "int" | "float";

export interface TypedNode {
  type: BaseType;
  /** The node's value is an int used where a float is needed: the checker wraps it in inttofloat. */
  widen?: boolean;
}

/**
 * The textbook's type rules for arithmetic: a literal with a fraction is a float, any other an int; a name has
 * the type the symbol table gives it; an operator on two ints gives an int, and on an int and a float widens the
 * int and gives a float. Assigning a float to an int is an error (a narrowing the language does not do silently).
 */
export function checkTypes(statement: Assignment, symbols: Readonly<Record<string, BaseType>>): { types: Map<string, TypedNode>; error?: string } {
  const types = new Map<string, TypedNode>();
  const visit = (e: Expr): BaseType => {
    if (e.kind === "num") return set(e.id, /\./.test(e.text) ? "float" : "int");
    if (e.kind === "id") {
      const type = symbols[e.name];
      if (!type) throw new TypeError(`${e.name} is not declared.`);
      return set(e.id, type);
    }
    if (e.kind === "neg") return set(e.id, visit(e.arg));
    const left = visit(e.left);
    const right = visit(e.right);
    if (left === right) return set(e.id, left);
    types.get((left === "int" ? e.left : e.right).id)!.widen = true;
    return set(e.id, "float");
  };
  const set = (id: string, type: BaseType) => {
    types.set(id, { type });
    return type;
  };
  try {
    const targetType = symbols[statement.target.name];
    if (!targetType) throw new TypeError(`${statement.target.name} is not declared.`);
    set(statement.target.id, targetType);
    const value = visit(statement.value);
    if (value === "float" && targetType === "int") return { types, error: `A float cannot be stored in ${statement.target.name}, an int.` };
    if (value === "int" && targetType === "float") types.get(statement.value.id)!.widen = true;
    set(statement.id, targetType);
    return { types };
  } catch (error) {
    if (error instanceof TypeError) return { types, error: error.message };
    throw error;
  }
}

/* ───────────────────────── Three-address code ───────────────────────── */

export interface Lowered {
  /** The instructions, in order: "t1 = rate * 60", "pos = t3". */
  code: string[];
  /** The address that holds each node's value: a name, a literal or a temporary. */
  address: Map<string, string>;
  /** The instruction (by index) that computed each interior node, for the lesson to point at. */
  emittedBy: Map<string, number>;
}

/**
 * Translates an assignment into three-address code, children first: every operator gets a new temporary
 * t1, t2, … and an instruction that computes it from its operands' addresses. With `types` (from checkTypes),
 * an int that must widen gets its own `inttofloat` instruction first, as in the textbook.
 */
export function lowerAssignment(statement: Assignment, types?: Map<string, TypedNode>): Lowered {
  const code: string[] = [];
  const address = new Map<string, string>();
  const emittedBy = new Map<string, number>();
  let temps = 0;
  const emit = (id: string, rhs: string) => {
    const t = `t${++temps}`;
    emittedBy.set(id, code.length);
    code.push(`${t} = ${rhs}`);
    return t;
  };
  const widen = (e: Expr, place: string) => (types?.get(e.id)?.widen ? emit(`${e.id}:widen`, `inttofloat(${place})`) : place);
  const visit = (e: Expr): string => {
    let place: string;
    if (e.kind === "num") place = e.text;
    else if (e.kind === "id") place = e.name;
    else if (e.kind === "neg") place = emit(e.id, `minus ${visit(e.arg)}`);
    else {
      const left = visit(e.left);
      const right = visit(e.right);
      place = emit(e.id, `${left} ${e.op} ${right}`);
    }
    address.set(e.id, place);
    return widen(e, place);
  };
  const value = visit(statement.value);
  emittedBy.set(statement.id, code.length);
  code.push(`${statement.target.name} = ${value}`);
  address.set(statement.target.id, statement.target.name);
  return { code, address, emittedBy };
}
