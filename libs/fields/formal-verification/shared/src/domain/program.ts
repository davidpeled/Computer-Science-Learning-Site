import { holds, readExpr, show, tokenize, valueOf, type Env, type Expr } from "./expression";

/**
 * A small programming language: assignment, if and while over whole numbers. It is written like TypeScript, so the
 * code shown in a lesson is the code its interpreter and its proof rules work on. Every statement knows its line.
 */
export type Statement =
  | { kind: "assign"; line: number; name: string; value: Expr }
  | { kind: "if"; line: number; test: Expr; then: Statement[]; else: Statement[] }
  | { kind: "while"; line: number; test: Expr; body: Statement[] };

/** Reads a program. One statement starts on one line; `// comments` are skipped. */
export function parseProgram(source: string): Statement[] {
  const tokens: string[] = [];
  const lines: number[] = [];
  source.split("\n").forEach((text, index) => {
    for (const token of tokenize(text.replace(/\/\/.*$/, ""))) {
      tokens.push(token);
      lines.push(index + 1);
    }
  });
  const total = tokens.length;
  const peek = () => tokens[0];
  const expect = (token: string) => {
    const got = tokens.shift();
    if (got !== token) throw new Error(`Expected "${token}", not "${got ?? "the end"}".`);
  };
  const block = (): Statement[] => {
    if (peek() !== "{") return [statement()];
    expect("{");
    const list: Statement[] = [];
    while (peek() !== "}") list.push(statement());
    expect("}");
    return list;
  };
  const condition = (): Expr => {
    expect("(");
    const test = readExpr(tokens);
    expect(")");
    return test;
  };
  const statement = (): Statement => {
    const line = lines[total - tokens.length] ?? 0;
    const word = tokens.shift();
    if (word === "while") return { kind: "while", line, test: condition(), body: block() };
    if (word === "if") {
      const test = condition();
      const then = block();
      if (peek() !== "else") return { kind: "if", line, test, then, else: [] };
      expect("else");
      return { kind: "if", line, test, then, else: block() };
    }
    if (!word || !/^[A-Za-z_]/.test(word)) throw new Error(`Expected a statement, not "${word ?? "the end"}".`);
    expect("=");
    const value = readExpr(tokens);
    expect(";");
    return { kind: "assign", line, name: word, value };
  };
  const program: Statement[] = [];
  while (tokens.length > 0) program.push(statement());
  return program;
}

/** One statement on one line, its blocks shortened to "…". */
export function showStatement(statement: Statement): string {
  if (statement.kind === "assign") return `${statement.name} = ${show(statement.value)};`;
  return `${statement.kind} (${show(statement.test)}) { … }`;
}

/* ───────────────────────────── Small steps ─────────────────────────── */

/** What is left to run, and what the variables hold: all there is to know about a running program. */
export interface Configuration {
  todo: Statement[];
  env: Env;
}

export type StepRule = "assign" | "if true" | "if false" | "while true" | "while false";

/** One step of a program, or null when nothing is left to run. */
export function stepOnce({ todo, env }: Configuration): (Configuration & { rule: StepRule; ran: Statement }) | null {
  const [first, ...rest] = todo;
  if (!first) return null;
  if (first.kind === "assign") return { rule: "assign", ran: first, todo: rest, env: { ...env, [first.name]: valueOf(first.value, env) } };
  const yes = holds(first.test, env);
  if (first.kind === "if") return { rule: yes ? "if true" : "if false", ran: first, todo: [...(yes ? first.then : first.else), ...rest], env };
  return { rule: yes ? "while true" : "while false", ran: first, todo: yes ? [...first.body, ...todo] : rest, env };
}

/** Runs a program to its end, or gives up after `limit` steps and returns null. */
export function runProgram(program: Statement[], env: Env, limit = 10_000): Env | null {
  let now: Configuration = { todo: program, env };
  for (let i = 0; i < limit; i++) {
    const next = stepOnce(now);
    if (!next) return now.env;
    now = next;
  }
  return null;
}
