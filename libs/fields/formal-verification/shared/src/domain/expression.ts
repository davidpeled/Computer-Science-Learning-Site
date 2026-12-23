/**
 * Whole-number expressions and the claims about them (assertions): what the programs of this field compute with,
 * and what their preconditions, postconditions and invariants are written in. One type covers both, so that
 * replacing a variable by an expression, the heart of Hoare logic, is one function.
 */
export type ArithmeticOp = "+" | "-" | "*";
export type CompareOp = "=" | "≠" | "<" | "≤" | ">" | "≥";
export type LogicOp = "∧" | "∨" | "→";

export type Expr =
  | { kind: "number"; value: number }
  | { kind: "variable"; name: string }
  | { kind: "constant"; value: boolean }
  | { kind: "arithmetic"; op: ArithmeticOp; left: Expr; right: Expr }
  | { kind: "compare"; op: CompareOp; left: Expr; right: Expr }
  | { kind: "logic"; op: LogicOp; left: Expr; right: Expr }
  | { kind: "not"; of: Expr };

export type Env = Readonly<Record<string, number>>;

export const number = (value: number): Expr => ({ kind: "number", value });
export const constant = (value: boolean): Expr => ({ kind: "constant", value });
export const and = (left: Expr, right: Expr): Expr => ({ kind: "logic", op: "∧", left, right });
export const implies = (left: Expr, right: Expr): Expr => ({ kind: "logic", op: "→", left, right });

const OPPOSITE: Record<CompareOp, CompareOp> = { "=": "≠", "≠": "=", "<": "≥", "≥": "<", ">": "≤", "≤": ">" };

/** The negation of a claim, pushed into a comparison where that is possible: not (x < 3) is x ≥ 3. */
export function negate(expr: Expr): Expr {
  if (expr.kind === "compare") return { ...expr, op: OPPOSITE[expr.op] };
  if (expr.kind === "constant") return constant(!expr.value);
  if (expr.kind === "not") return expr.of;
  return { kind: "not", of: expr };
}

/* ─────────────────────────────── Reading ───────────────────────────── */

const SPELLINGS: Record<string, string> = { "==": "=", "===": "=", "!=": "≠", "!==": "≠", "<=": "≤", ">=": "≥", "&&": "∧", "||": "∨", "->": "→", "!": "¬" };
const TOKEN = /\s*(===|!==|==|!=|<=|>=|&&|\|\||->|[A-Za-z_][A-Za-z0-9_]*|\d+|[-+*()<>=!≠≤≥∧∨→¬{};])/y;

export function tokenize(source: string): string[] {
  const tokens: string[] = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex < source.trimEnd().length) {
    const at = TOKEN.lastIndex;
    const match = TOKEN.exec(source);
    if (!match) throw new Error(`Cannot read "${source.slice(at).trim()}".`);
    tokens.push(SPELLINGS[match[1]!] ?? match[1]!);
  }
  return tokens;
}

const LEVELS: readonly (readonly string[])[] = [["→"], ["∨"], ["∧"], ["=", "≠", "<", "≤", ">", "≥"], ["+", "-"], ["*"]];

function build(op: string, left: Expr, right: Expr): Expr {
  if (op === "+" || op === "-" || op === "*") return { kind: "arithmetic", op, left, right };
  if (op === "∧" || op === "∨" || op === "→") return { kind: "logic", op, left, right };
  return { kind: "compare", op: op as CompareOp, left, right };
}

/** Reads one expression from the front of `tokens`, and removes what it read. */
export function readExpr(tokens: string[], level = 0): Expr {
  const ops = LEVELS[level];
  if (!ops) return readAtom(tokens);
  const left = readExpr(tokens, level + 1);
  if (level === 0) return tokens[0] === "→" ? build(tokens.shift()!, left, readExpr(tokens, 0)) : left;
  let result = left;
  while (tokens.length > 0 && ops.includes(tokens[0]!)) result = build(tokens.shift()!, result, readExpr(tokens, level + 1));
  return result;
}

function readAtom(tokens: string[]): Expr {
  const token = tokens.shift();
  if (token === "(") {
    const inner = readExpr(tokens);
    if (tokens.shift() !== ")") throw new Error("Missing a closing parenthesis.");
    return inner;
  }
  if (token === "¬") return { kind: "not", of: readAtom(tokens) };
  if (token === "true" || token === "false") return constant(token === "true");
  if (token && /^\d+$/.test(token)) return number(Number(token));
  if (token && /^[A-Za-z_]/.test(token)) return { kind: "variable", name: token };
  throw new Error(`Expected a value, not "${token ?? "the end"}".`);
}

/** `parseExpr("r == m * i && i <= n")`. Also reads =, ≤, ≥, ≠, ∧, ∨, → and ¬. */
export function parseExpr(source: string): Expr {
  const tokens = tokenize(source);
  const expr = readExpr(tokens);
  if (tokens.length > 0) throw new Error(`Did not expect "${tokens[0]}" in "${source}".`);
  return expr;
}

/* ─────────────────────────────── Showing ───────────────────────────── */

const levelOf = (expr: Expr) => (expr.kind === "arithmetic" || expr.kind === "compare" || expr.kind === "logic" ? LEVELS.findIndex((ops) => ops.includes(expr.op)) : LEVELS.length);

/** The expression as text, with only the parentheses it needs. `tight` leaves out the spaces around comparisons. */
export function show(expr: Expr, tight = false): string {
  if (expr.kind === "number") return String(expr.value);
  if (expr.kind === "variable") return expr.name;
  if (expr.kind === "constant") return String(expr.value);
  if (expr.kind === "not") return `¬(${show(expr.of, tight)})`;
  const level = levelOf(expr);
  const side = (child: Expr, right: boolean) => {
    const inner = levelOf(child);
    // A minus needs them on the right, and ∧ inside ∨ gets them because few people remember which binds tighter.
    const wrap = inner < level || (inner === level && (right ? expr.op === "-" : expr.op === "→")) || (expr.kind === "logic" && child.kind === "logic" && child.op !== expr.op);
    return wrap ? `(${show(child, tight)})` : show(child, tight);
  };
  const gap = expr.kind === "arithmetic" || (tight && expr.kind === "compare") ? "" : " ";
  return `${side(expr.left, false)}${gap}${expr.op}${gap}${side(expr.right, true)}`;
}

/* ────────────────────────────── Computing ──────────────────────────── */

export function variablesOf(expr: Expr): string[] {
  const names = new Set<string>();
  const walk = (e: Expr): void => {
    if (e.kind === "variable") names.add(e.name);
    else if (e.kind === "not") walk(e.of);
    else if ("left" in e) {
      walk(e.left);
      walk(e.right);
    }
  };
  walk(expr);
  return [...names].sort();
}

/** The value of an arithmetic expression. */
export function valueOf(expr: Expr, env: Env): number {
  if (expr.kind === "number") return expr.value;
  if (expr.kind === "variable") {
    const value = env[expr.name];
    if (value === undefined) throw new Error(`${expr.name} has no value.`);
    return value;
  }
  if (expr.kind !== "arithmetic") throw new Error(`"${show(expr)}" is not a number.`);
  const [left, right] = [valueOf(expr.left, env), valueOf(expr.right, env)];
  return expr.op === "+" ? left + right : expr.op === "-" ? left - right : left * right;
}

/** Whether a claim is true for these values. */
export function holds(expr: Expr, env: Env): boolean {
  if (expr.kind === "constant") return expr.value;
  if (expr.kind === "not") return !holds(expr.of, env);
  if (expr.kind === "logic") {
    const left = holds(expr.left, env);
    if (expr.op === "∧") return left && holds(expr.right, env);
    return expr.op === "∨" ? left || holds(expr.right, env) : !left || holds(expr.right, env);
  }
  if (expr.kind !== "compare") throw new Error(`"${show(expr)}" is not a claim.`);
  const [left, right] = [valueOf(expr.left, env), valueOf(expr.right, env)];
  return { "=": left === right, "≠": left !== right, "<": left < right, "≤": left <= right, ">": left > right, "≥": left >= right }[expr.op];
}

/** `expr` with every `name` replaced by `by`: what the assignment `name = by` does to a claim, read backwards. */
export function substitute(expr: Expr, name: string, by: Expr): Expr {
  if (expr.kind === "variable") return expr.name === name ? by : expr;
  if (expr.kind === "not") return { ...expr, of: substitute(expr.of, name, by) };
  if ("left" in expr) return { ...expr, left: substitute(expr.left, name, by), right: substitute(expr.right, name, by) };
  return expr;
}

/* ────────────────────────────── Tidying up ─────────────────────────── */

/** An expression as "2x - y + 3", or null when it multiplies variables together. */
function linear(expr: Expr): Map<string, number> | null {
  if (expr.kind === "number") return new Map([["", expr.value]]);
  if (expr.kind === "variable") return new Map([[expr.name, 1]]);
  if (expr.kind !== "arithmetic") return null;
  const [left, right] = [linear(expr.left), linear(expr.right)];
  if (!left || !right) return null;
  if (expr.op === "*") {
    const [factor, rest] = expr.left.kind === "number" ? [expr.left.value, right] : expr.right.kind === "number" ? [expr.right.value, left] : [null, null];
    return factor === null ? null : new Map([...rest].map(([name, count]) => [name, count * factor]));
  }
  const sum = new Map(left);
  for (const [name, count] of right) sum.set(name, (sum.get(name) ?? 0) + (expr.op === "+" ? count : -count));
  return sum;
}

function tidyNumber(expr: Expr): Expr {
  const parts = linear(expr);
  if (!parts) return expr;
  const terms = [...parts].filter(([, count]) => count !== 0).sort(([a, x], [b, y]) => Number(a === "") - Number(b === "") || Number(x < 0) - Number(y < 0));
  if (terms.length === 0) return number(0);
  let result: Expr | null = null;
  for (const [name, count] of terms) {
    const size = Math.abs(count);
    const term: Expr = name === "" ? number(size) : size === 1 ? { kind: "variable", name } : { kind: "arithmetic", op: "*", left: number(size), right: { kind: "variable", name } };
    if (result) result = { kind: "arithmetic", op: count < 0 ? "-" : "+", left: result, right: term };
    else result = count < 0 ? { kind: "arithmetic", op: "-", left: number(0), right: term } : term;
  }
  return result!;
}

/** The same claim, shorter: collects terms, and drops the parts that are plainly true or false. Never changes its meaning. */
export function simplify(expr: Expr): Expr {
  if (expr.kind === "compare") {
    const [left, right] = [tidyNumber(expr.left), tidyNumber(expr.right)];
    if (show(left) === show(right)) return constant(expr.op === "=" || expr.op === "≤" || expr.op === "≥");
    if (left.kind === "number" && right.kind === "number") return constant(holds({ ...expr, left, right }, {}));
    return { ...expr, left, right };
  }
  if (expr.kind === "not") return negate(simplify(expr.of));
  if (expr.kind !== "logic") return expr;
  const [left, right] = [simplify(expr.left), simplify(expr.right)];
  const is = (e: Expr, value: boolean) => e.kind === "constant" && e.value === value;
  if (expr.op === "∧") return is(left, true) ? right : is(right, true) ? left : is(left, false) || is(right, false) ? constant(false) : { ...expr, left, right };
  if (expr.op === "∨") return is(left, false) ? right : is(right, false) ? left : is(left, true) || is(right, true) ? constant(true) : { ...expr, left, right };
  return is(left, true) ? right : is(left, false) || is(right, true) ? constant(true) : { ...expr, left, right };
}

/**
 * Looks for values from `from` to `to` that make a claim false, smallest first. Returns null when it holds for all
 * of them, which is evidence and not a proof: a solver is what covers every number.
 */
export function counterexample(claim: Expr, from: number, to: number): Record<string, number> | null {
  const names = variablesOf(claim);
  const values = Array.from({ length: to - from + 1 }, (_, i) => from + i).sort((a, b) => Math.abs(a) - Math.abs(b) || b - a);
  const env: Record<string, number> = {};
  const search = (index: number): boolean => {
    if (index === names.length) return !holds(claim, env);
    return values.some((value) => {
      env[names[index]!] = value;
      return search(index + 1);
    });
  };
  return search(0) ? { ...env } : null;
}
