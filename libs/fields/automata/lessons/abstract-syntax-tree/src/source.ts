/**
 * The code shown beside the players. A test runs both for real and checks they build and compute what
 * ./syntax.ts does, so the page cannot show code that disagrees with its pictures.
 */

/** A recursive descent parser: one function per grammar rule. */
export const PARSER_SOURCE = `type Node =
  | { kind: "num"; value: number }
  | { kind: "bin"; op: string; left: Node; right: Node };

let tokens: string[] = [];
let pos = 0;
const peek = () => tokens[pos];
const next = () => tokens[pos++];

// Expr → Term (("+" | "-") Term)*
function parseExpr(): Node {
  let left = parseTerm();
  while (peek() === "+" || peek() === "-") {
    const op = next();
    const right = parseTerm();
    left = { kind: "bin", op, left, right };
  }
  return left;
}

// Term → Factor (("*" | "/") Factor)*
function parseTerm(): Node {
  let left = parseFactor();
  while (peek() === "*" || peek() === "/") {
    const op = next();
    const right = parseFactor();
    left = { kind: "bin", op, left, right };
  }
  return left;
}

// Factor → number | "(" Expr ")"
function parseFactor(): Node {
  if (peek() === "(") {
    next(); // skip "("
    const inner = parseExpr();
    next(); // skip ")"
    return inner;
  }
  return { kind: "num", value: Number(next()) };
}

function parse(source: string): Node {
  tokens = source.match(/\\d+|[-+*/()]/g) ?? [];
  pos = 0;
  return parseExpr();
}

parse("2 * (3 + 4) - 5");`;

/** The tree-walking evaluator. */
export const EVALUATE_SOURCE = `type Node =
  | { kind: "num"; value: number }
  | { kind: "bin"; op: string; left: Node; right: Node };

function evaluate(node: Node): number {
  if (node.kind === "num") return node.value;
  const left = evaluate(node.left);
  const right = evaluate(node.right);
  switch (node.op) {
    case "+": return left + right;
    case "-": return left - right;
    case "*": return left * right;
    default:  return left / right;
  }
}`;
