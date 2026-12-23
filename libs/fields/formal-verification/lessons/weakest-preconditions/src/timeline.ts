import { createRecorder, defineTrace, traceCellKey, type Timeline, type TraceFrame, type VizMark } from "@cs/visualization";
import { counterexample, implies, negate, obligationsOf, parseExpr, parseProgram, show, weakestPrecondition, type Expr, type Obligation } from "@cs/formal-verification-shared";
import { CLAMP_SOURCE, MULTIPLY_SOURCE } from "./source";

const tight = (expr: Expr) => show(expr, true);
const claim = (expr: Expr) => `{${show(expr)}}`;

/* ────────────────────────────── The clamp ──────────────────────────── */

export const CLAMP = parseProgram(CLAMP_SOURCE);
export const CLAMP_POST = parseExpr("lo ≤ x ∧ x ≤ hi");

export interface Branch {
  id: string;
  /** What the test told us in this branch. */
  knowing: Expr;
  /** What must hold, straight from the assignment rule. */
  need: Expr;
  /** The same in fewer words, given `knowing`. timeline.test.ts checks that it says the same. */
  shorter: Expr;
}

/** One `if` without an else, read backwards: its two branches and the claim before it. */
function branches(index: number, after: Expr, shorter: [string, string], ids: [string, string]): Branch[] {
  const statement = CLAMP[index]!;
  if (statement.kind !== "if") throw new Error("The clamp is two ifs.");
  return [
    { id: ids[0], knowing: statement.test, need: weakestPrecondition(statement.then, after), shorter: parseExpr(shorter[0]) },
    { id: ids[1], knowing: negate(statement.test), need: weakestPrecondition(statement.else, after), shorter: parseExpr(shorter[1]) },
  ];
}
export const SECOND = branches(1, CLAMP_POST, ["lo ≤ hi", "lo ≤ x"], ["above", "notAbove"]);
/** Between the two ifs. timeline.test.ts checks that it is the weakest precondition of the second one. */
export const MIDDLE = parseExpr("lo ≤ x ∧ lo ≤ hi");
export const FIRST = branches(0, MIDDLE, ["lo ≤ hi", "lo ≤ hi"], ["below", "notBelow"]);
export const CLAMP_PRE = parseExpr("lo ≤ hi");

const ROWS = [...SECOND, ...FIRST];
export const CLAMP_SHAPE = defineTrace({
  table: { label: "The branches", corner: "If", columns: [{ id: "need", label: "we need" }, { id: "shorter", label: "that is" }], rows: ROWS.map((row) => ({ id: row.id, label: show(row.knowing) })) },
  output: { label: "Code and claims" },
});

/**
 * The clamp read from its last line to its first, until the condition its caller must meet comes out.
 *
 * Marks: accent = the claim being pushed back; focus = the statement; change = what this step works out; settled = the answer.
 */
export function recordClamp(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const filled = new Map<string, Branch>();
  const known: (string | null)[] = [null, claim(MIDDLE), claim(CLAMP_POST)];
  let shown = 1;
  const statements = CLAMP.map((statement) => (statement.kind === "if" && statement.then[0]?.kind === "assign" ? `if (${show(statement.test)}) ${statement.then[0].name} = ${show(statement.then[0].value)};` : ""));
  const lines = () => [known[0] ?? "{ ? }", statements[0]!, shown > 1 ? known[1]! : "{ ? }", statements[1]!, known[2]!];
  const frame = (output: Record<number, VizMark>, now: string[] = [], action?: string): TraceFrame => ({
    ...(action && { action: { text: action, mark: "change" as VizMark } }),
    table: {
      values: ROWS.map((row) => (filled.has(row.id) ? [tight(row.need), tight(row.shorter)] : [null, null])),
      cellMarks: Object.fromEntries(now.flatMap((id) => [[traceCellKey(id, "need"), "change"], [traceCellKey(id, "shorter"), "change"]])) as Record<string, VizMark>,
    },
    output: { lines: lines(), marks: output },
  });
  rec.step(frame({ 4: "accent" }), "This code should move x into the range from lo to hi. The claim on the last line says so. We do not write a precondition. We ask what it has to be.", 2);

  const [above, notAbove] = SECOND as [Branch, Branch];
  filled.set("above", above);
  rec.step(frame({ 3: "focus", 4: "accent" }, ["above"], "x > hi: put hi for x"), "Start with the last line. If x is above hi, x becomes hi, so put hi for x in the claim. hi ≤ hi is always true, which leaves lo ≤ hi.", 2);
  filled.set("notAbove", notAbove);
  rec.step(frame({ 3: "focus", 4: "accent" }, ["notAbove"], "x ≤ hi: nothing runs"), "If not, nothing happens to x, so the claim itself must already be true. We know x ≤ hi in this branch, which leaves lo ≤ x.", 2);
  shown = 2;
  rec.step(frame({ 2: "change", 3: "focus" }, [], "join the two branches"), "Between the two lines both branches have to be covered. Put together and tidied up, that is lo ≤ x and lo ≤ hi.", 2);

  const [below, notBelow] = FIRST as [Branch, Branch];
  filled.set("below", below);
  rec.step(frame({ 1: "focus", 2: "accent" }, ["below"], "x < lo: put lo for x"), "Now the first line, with that as its goal. If x is below lo, put lo for x. lo ≤ lo is always true, and lo ≤ hi stays.", 1);
  filled.set("notBelow", notBelow);
  rec.step(frame({ 1: "focus", 2: "accent" }, ["notBelow"], "x ≥ lo: nothing runs"), "If x is not below lo, the first half is known already, and again lo ≤ hi stays.", 1);
  known[0] = claim(CLAMP_PRE);
  rec.step(
    { ...frame({ 0: "settled" }, [], "weakest precondition"), verdict: { holds: true, text: "Right exactly when lo ≤ hi" } },
    "Both branches ask for the same thing: lo ≤ hi. So the code is right whenever lo ≤ hi, and wrong whenever it is not. Nobody had written that condition down. The code told us.",
    [1, 2],
  );
  return rec.done();
}

/* ─────────────────────────── A loop's obligations ──────────────────── */

export const MULTIPLY = parseProgram(MULTIPLY_SOURCE);
export const LOOP_LINE = MULTIPLY.find((statement) => statement.kind === "while")!.line;
export const PRE = parseExpr("n ≥ 0");
export const POST = parseExpr("r = m*n");
export const WEAK = parseExpr("r = m*i");
export const STRONG = parseExpr("r = m*i ∧ i ≤ n");

export const obligationsWith = (invariant: Expr): Obligation[] => obligationsOf(PRE, MULTIPLY, POST, { [LOOP_LINE]: invariant });

/** A claim cut at its outermost "and", so each half can be proved on its own. */
const halves = (expr: Expr): Expr[] => (expr.kind === "logic" && expr.op === "∧" ? [...halves(expr.left), ...halves(expr.right)] : [expr]);

const OBLIGATION_ROWS = [
  { id: "startR", label: "start: r" },
  { id: "startI", label: "start: i" },
  { id: "keepR", label: "keep: r" },
  { id: "keepI", label: "keep: i" },
  { id: "finish", label: "finish" },
] as const;
type RowId = (typeof OBLIGATION_ROWS)[number]["id"];

export interface Row {
  id: RowId;
  given: Expr;
  prove: Expr;
  /** Values that break it, or null when a search over small numbers finds none. */
  broken: Record<string, number> | null;
}

export function rowsWith(invariant: Expr): Row[] {
  return obligationsWith(invariant).flatMap(({ name, given, prove }) =>
    (name === "finish" ? [prove] : halves(prove)).map((part, index): Row => {
      const id = name === "finish" ? "finish" : (`${name}${index === 0 ? "R" : "I"}` as RowId);
      return { id, given, prove: part, broken: counterexample(implies(given, part), -3, 3) };
    }),
  );
}

export const LOOP_SHAPE = defineTrace({
  table: {
    label: "Left to prove",
    corner: "Obligation",
    columns: [{ id: "given", label: "we know" }, { id: "prove", label: "show" }, { id: "answer", label: "answer" }],
    rows: OBLIGATION_ROWS.map(({ id, label }) => ({ id, label })),
  },
});

const WHY: Record<RowId, string> = {
  startR: "The first obligation is about the start, where r and i are 0. 0 = m*0 is true for every m.",
  startI: "With a second half in the invariant there are two more things to show. At the start, 0 ≤ n is what we were given.",
  keepR: "One round: if r = m*i, then r+m = m*i+m, which is m*(i+1). It holds.",
  keepI: "One round again: i < n means that i+1 ≤ n, because these are whole numbers.",
  finish: "",
};

/**
 * The obligations of the multiplying loop, first with an invariant that is too weak, then with a better one.
 *
 * Marks: focus = the obligation being looked at; settled = it holds; change = it fails.
 */
export function recordObligations(): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const run = (invariant: Expr, intro: string, end: (finish: Row) => { caption: string; verdict: string }) => {
    const rows = rowsWith(invariant);
    const answered = new Set<RowId>();
    const values = () =>
      OBLIGATION_ROWS.map(({ id }) => {
        const row = rows.find((r) => r.id === id);
        return row ? [tight(row.given), tight(row.prove), answered.has(id) ? (row.broken ? "fails" : "holds") : null] : [null, null, null];
      });
    const marks = () => Object.fromEntries(rows.filter((row) => answered.has(row.id)).map((row) => [traceCellKey(row.id, "answer"), row.broken ? "change" : "settled"])) as Record<string, VizMark>;
    const action = { text: `invariant: ${show(invariant)}`, mark: "accent" as VizMark };
    rec.step({ action, table: { values: values() } }, intro, LOOP_LINE);
    for (const row of rows) {
      answered.add(row.id);
      const last = row.id === "finish";
      const closing = last ? end(row) : null;
      rec.step(
        { action, table: { values: values(), cellMarks: marks(), rowMarks: { [row.id]: "focus" } }, ...(closing && { verdict: { holds: row.broken === null, text: closing.verdict } }) },
        closing?.caption ?? WHY[row.id],
        row.id.startsWith("keep") ? [LOOP_LINE + 1, LOOP_LINE + 2] : row.id.startsWith("start") ? [1, 2] : LOOP_LINE,
      );
    }
  };
  run(WEAK, "The loop should leave m*n in r. Say we give the invariant r = m*i. Walking backwards over the code leaves these claims about numbers. The program is gone.", ({ broken }) => ({
    caption: `At the end we know r = m*i and i ≥ n, and that does not give r = m*n. Values that break it: ${Object.entries(broken!).map(([name, value]) => `${name} = ${value}`).join(", ")}. The real loop never gets there, but our invariant does not say so.`,
    verdict: "Not proved",
  }));
  run(STRONG, "The invariant has to rule that out. Add what the loop also keeps true: i ≤ n.", () => ({
    caption: "Now i ≤ n and i ≥ n together make i equal to n, and r = m*i becomes r = m*n. Every line holds, so the loop is right. The only thing a person did was to give the invariant.",
    verdict: "Proved",
  }));
  return rec.done();
}

