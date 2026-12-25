import { and, implies, negate, parseExpr, parseProgram, show, simplify, weakestPrecondition, type Expr, type Statement } from "@cs/formal-verification-shared";
import { MULTIPLY_SOURCE, SWAP_SOURCE } from "./source";

const code = (statement: Statement) => (statement.kind === "assign" ? `${statement.name} = ${show(statement.value)};` : "");
export const claim = (expr: Expr) => `{${show(expr)}}`;

/* ─────────────────────────────── The swap ──────────────────────────── */

export const SWAP = parseProgram(SWAP_SOURCE);
export const SWAP_PRE = parseExpr("x = a ∧ y = b");
export const SWAP_POST = parseExpr("x = b ∧ y = a");

/** What must hold before each statement, last one first: the assignment rule applied three times. */
export const SWAP_CLAIMS: Expr[] = SWAP.map((_, index) => weakestPrecondition(SWAP.slice(index), SWAP_POST));

/** The finished outline: claim, statement, claim, … The first claim is the precondition, the second what the rule asks for. */
export const SWAP_LINES: string[] = [claim(SWAP_PRE), ...SWAP.flatMap((statement, index) => [claim(SWAP_CLAIMS[index]!), code(statement)]), claim(SWAP_POST)];
export const SWAP_SIMPLE = simplify(SWAP_CLAIMS[0]!);

/* ─────────────────────────────── The loop ──────────────────────────── */

export const MULTIPLY = parseProgram(MULTIPLY_SOURCE);
export const PRE = parseExpr("n ≥ 0");
export const POST = parseExpr("r = m*n");
export const INVARIANT = parseExpr("r = m*i ∧ i ≤ n");

const loop = MULTIPLY.find((statement) => statement.kind === "while")!;
const [setR, setI] = MULTIPLY;
const [addM, addOne] = loop.body;

export const AFTER_ADD = weakestPrecondition([addOne!], INVARIANT);
export const BEFORE_ADD = weakestPrecondition([addM!, addOne!], INVARIANT);
export const IN_LOOP = and(INVARIANT, loop.test);
export const AT_EXIT = and(INVARIANT, negate(loop.test));
/** What the two assignments before the loop need, so that the invariant holds when it starts. */
export const AT_START = weakestPrecondition([setR!, setI!], INVARIANT);

export const OUTLINE = {
  pre: claim(PRE),
  init: `${code(setR!)} ${code(setI!)}`,
  invariant: claim(INVARIANT),
  loop: `while (${show(loop.test)}) {`,
  inLoop: `  ${claim(IN_LOOP)}`,
  beforeAdd: `  ${claim(BEFORE_ADD)}`,
  add: `  ${code(addM!)}`,
  afterAdd: `  ${claim(AFTER_ADD)}`,
  next: `  ${code(addOne!)}`,
  again: `  ${claim(INVARIANT)}`,
  close: "}",
  exit: claim(AT_EXIT),
  post: claim(POST),
} as const;
export type OutlineLine = keyof typeof OUTLINE;

/** The three places where one claim must follow from another. Everything else in the proof is copying. */
export const IMPLICATIONS: { name: string; claim: Expr }[] = [
  { name: "start", claim: implies(PRE, AT_START) },
  { name: "keep", claim: implies(IN_LOOP, BEFORE_ADD) },
  { name: "finish", claim: implies(AT_EXIT, POST) },
];
