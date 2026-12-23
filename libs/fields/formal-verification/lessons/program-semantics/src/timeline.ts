import { branch, createRecorder, defineTrace, defineTree, traceCellKey, treeFrame, type Timeline, type TraceFrame, type TreeFrame, type TreeShape, type TreeSpec, type VizMark } from "@cs/visualization";
import { holds, parseProgram, show, showStatement, stepOnce, valueOf, type Env, type Statement, type StepRule } from "@cs/formal-verification-shared";
import { SUM_SOURCE } from "./source";

export const SUM: Statement[] = parseProgram(SUM_SOURCE);
export const START_N = 2;

/* ───────────────────────────── Small steps ─────────────────────────── */

export const RUN_SHAPE = defineTrace({
  table: { label: "State", corner: "Variable", columns: [{ id: "value", label: "value" }], rows: ["n", "s"].map((name) => ({ id: name, label: name })) },
  output: { label: "Left to run" },
});

const RULE_NAME: Record<StepRule, string> = { assign: "assignment", "if true": "if, test is true", "if false": "if, test is false", "while true": "while, test is true", "while false": "while, test is false" };

/**
 * The program run by the small-step rules, one rule per step, until nothing is left.
 *
 * Marks: focus = the statement that runs next; change = the variable that just changed; settled = the final state.
 */
export function recordSmallSteps(n = START_N): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const values = (env: Env) => ["n", "s"].map((name) => [env[name] === undefined ? null : String(env[name])]);
  let now: { todo: Statement[]; env: Env } = { todo: SUM, env: { n } };
  const frame = (marks: Record<string, VizMark> = {}): TraceFrame => ({
    table: { values: values(now.env), cellMarks: marks },
    output: { lines: now.todo.map(showStatement), ...(now.todo.length > 0 && { marks: { 0: "focus" as VizMark } }) },
  });
  rec.step(frame(), `A running program is two things: the statements still to run, and the state, which says what each variable holds. We start with n = ${n}. Every step looks only at the first statement.`, SUM[0]!.line);
  for (let next = stepOnce(now); next; next = stepOnce(now)) {
    const { rule, ran } = next;
    const before = now.env;
    now = { todo: next.todo, env: next.env };
    const over = now.todo.length === 0;
    const test = ran.kind === "assign" ? "" : show(ran.test);
    const caption =
      ran.kind === "assign"
        ? `The assignment rule: work out ${show(ran.value)} in the current state, which gives ${valueOf(ran.value, before)}, store it in ${ran.name}, and drop the statement from the list.`
        : rule === "while true"
          ? `The while rule: ${test} is true, since n is ${before.n}. Put the body in front of the list and keep the loop behind it. The state does not change.`
          : `${test} is false now, so the loop leaves the list. Nothing is left to run: the program ends, and what it means for n = ${n} is s = ${before.s}.`;
    rec.step(
      {
        ...frame(ran.kind === "assign" ? { [traceCellKey(ran.name, "value")]: "change" } : over ? { [traceCellKey("s", "value")]: "settled" } : {}),
        action: { text: RULE_NAME[rule], mark: ran.kind === "assign" ? "change" : "focus" },
        ...(over && { verdict: { holds: true, text: `Ends with s = ${before.s}` } }),
      },
      caption,
      ran.line,
    );
  }
  return rec.done();
}

/* ────────────────────────────── Big steps ──────────────────────────── */

interface Derivation {
  id: string;
  statement: Statement;
  before: Env;
  after: Env;
  parts: Derivation[];
}

/** Runs one statement and keeps the whole tree of runs it was made of: a loop is its body, then the loop again. */
export function derive(statement: Statement, before: Env, id = "w"): Derivation {
  if (statement.kind === "assign") return { id, statement, before, after: { ...before, [statement.name]: valueOf(statement.value, before) }, parts: [] };
  const parts: Derivation[] = [];
  let env = before;
  const add = (next: Statement) => {
    const part = derive(next, env, `${id}${parts.length}`);
    parts.push(part);
    env = part.after;
  };
  if (statement.kind === "if") (holds(statement.test, env) ? statement.then : statement.else).forEach(add);
  else if (holds(statement.test, env)) [...statement.body, statement].forEach(add);
  return { id, statement, before, after: env, parts };
}

const labelOf = (statement: Statement) => (statement.kind === "assign" ? `${statement.name}=${show(statement.value)}` : statement.kind);
const specOf = (run: Derivation): TreeSpec => branch(run.id, labelOf(run.statement), ...run.parts.map(specOf));

const LOOP = derive(SUM[1]!, { n: START_N, s: 0 });
export const BIG_STEP_TREE: TreeShape = defineTree("tree", specOf(LOOP));

const inWords = (env: Env) => `n = ${env.n}, s = ${env.s}`;

/**
 * The loop as one derivation: every statement takes a state and gives one back.
 *
 * Marks: accent = started, waiting for the parts below it; change = finished now; settled = finished before.
 * Badges: the value a finished statement left in s and n.
 */
export function recordBigSteps(): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const open: string[] = [];
  const done: string[] = [];
  const badges: Record<string, string> = {};
  const shown = new Set<string>();
  const all = BIG_STEP_TREE.nodes.map((node) => node.id);
  const step = (now: Record<string, VizMark>, caption: string, line: number) =>
    rec.step(
      treeFrame({ marks: { ...Object.fromEntries([...open.map((id) => [id, "accent"]), ...done.map((id) => [id, "settled"])]), ...now }, hidden: all.filter((id) => !shown.has(id)), badges }),
      caption,
      line,
    );
  const walk = (run: Derivation, depth: number) => {
    shown.add(run.id);
    const { statement, before, after } = run;
    const finish = () => {
      done.push(run.id);
      badges[run.id] = `n${after.n} s${after.s}`;
    };
    if (statement.kind === "assign") {
      finish();
      step({ [run.id]: "change" }, `${showStatement(statement)} takes the state ${inWords(before)} and gives ${inWords(after)}.`, statement.line);
      return;
    }
    if (run.parts.length === 0) {
      finish();
      step({ [run.id]: "change" }, `Here n is ${before.n}, so the test is false. This loop does nothing: it gives back the state it got, ${inWords(after)}.`, statement.line);
      return;
    }
    open.push(run.id);
    step(
      { [run.id]: "focus" },
      depth === 0
        ? `What does the loop do to the state ${inWords(before)}? The test is true, so the answer is made of three smaller ones: the two statements of the body, and then the same loop again.`
        : `The loop again, now from ${inWords(before)}. The test is still true, so it too is a body and a loop.`,
      statement.line,
    );
    run.parts.forEach((part) => walk(part, depth + 1));
    open.pop();
    finish();
    step(
      { [run.id]: "change" },
      depth === 0 ? `Its three parts are finished, so the first loop is too. In one line: from ${inWords(before)}, the loop gives ${inWords(after)}. The tree is the proof of that line.` : `All its parts are known, so this loop is too: it gives what its last part gave, ${inWords(after)}.`,
      statement.line,
    );
  };
  walk(LOOP, 0);
  return rec.done();
}
