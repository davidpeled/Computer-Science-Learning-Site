import { Callout, Figure, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { Stage, type VizMark } from "@cs/visualization";
import { assignments, evaluate, FactTable, fullTruthTable, show, truthCellKey, truthTableFrame, TruthTableViewStatic, TruthTableVisualizer, variablesOf, type Formula } from "@cs/logic-shared";
import { FALLACY, KINDS, MODUS_PONENS } from "./lesson-data";
import { TABLE_SOURCE } from "./source";
import { recordTable, tableShape, verdictOf } from "./timeline";
import { YourTurn } from "./your-turn";

/** Recorded once when the lesson module loads, not on every render. */
const BUILD = recordTable(MODUS_PONENS);
const BUILD_SHAPE = tableShape(MODUS_PONENS);

/** A finished table, the whole formula's column marked: true rows settled, false rows in focus. */
function finished(formula: Formula) {
  const { shape, values } = fullTruthTable(formula);
  const whole = shape.columns.at(-1)!.id;
  const rows = assignments(variablesOf(formula));
  const cellMarks = Object.fromEntries(rows.map((env, r) => [truthCellKey(r, whole), (evaluate(formula, env) ? "settled" : "focus") as VizMark]));
  return { shape, frame: truthTableFrame(shape, { values, cellMarks, verdict: verdictOf(formula) }) };
}

const KIND_TABLES = KINDS.map((formula) => ({ formula, ...finished(formula) }));
const FALLACY_TABLE = finished(FALLACY);

const FORMS: [string, string, string][] = [
  ["Modus ponens", "p → q, p, so q", "Valid"],
  ["Modus tollens", "p → q, ¬q, so ¬p", "Valid"],
  ["Hypothetical syllogism", "p → q, q → r, so p → r", "Valid"],
  ["Disjunctive syllogism", "p ∨ q, ¬p, so q", "Valid"],
  ["Affirming the consequent", "p → q, q, so p", "Invalid: p = F, q = T"],
  ["Denying the antecedent", "p → q, ¬p, so ¬q", "Invalid: p = F, q = T"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A formula's value depends only on its variables, and each variable has only two values. So there is a finite list
            of cases to check: one per way of setting the variables. A <strong>truth table</strong> writes them all down, one
            row each, and works out the formula in every row.
          </p>
          <p>
            With n variables there are 2 × 2 × … × 2 = 2ⁿ rows. Two variables make 4 rows, three make 8, four make 16. Small
            enough to do by hand, and a program can do it for any formula, which makes the truth table the simplest
            decision procedure in logic: it always finishes, and it is always right.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A truth table answers any question about a propositional formula by checking every case. Whether a formula can be
          true, must be true, or says the same as another formula: read it off the rows.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="build" step={2} title="Building a table">
        <Prose className="mb-6">
          <p>
            Take {show(MODUS_PONENS)}: “if p implies q, and p is true, then q is true”. The left columns list the variables,
            then each part of the formula gets a column, inner parts first, so every cell is worked out from cells already
            filled to its left. The last column is the whole formula:
          </p>
        </Prose>
        <TruthTableVisualizer
          label={`Building the truth table of ${show(MODUS_PONENS)}, step by step`}
          shape={BUILD_SHAPE}
          timeline={BUILD}
          code={{ source: TABLE_SOURCE, lang: "typescript", label: "truth-table.ts" }}
        />
      </LessonSection>

      <LessonSection id="kinds" step={3} title="Always, never or sometimes">
        <Prose>
          <p>The last column sorts every formula into one of three kinds:</p>
          <ul>
            <li>
              A <strong>tautology</strong> is true in every row. It is a law of logic, true whatever the variables stand for.
            </li>
            <li>
              A <strong>contradiction</strong> is false in every row. It can never be true.
            </li>
            <li>
              Anything else is <strong>contingent</strong>: true in some rows and false in others. A formula with at least one
              true row is <strong>satisfiable</strong>, so tautologies and contingent formulas both are.
            </li>
          </ul>
        </Prose>
        <Figure className="mt-6" caption="One formula of each kind. The marked cells are the whole formula's value in each row.">
          <div className="grid gap-4 md:grid-cols-3">
            {KIND_TABLES.map(({ formula, shape, frame }) => (
              <Stage key={show(formula)} className="flex items-start justify-center">
                <TruthTableViewStatic shape={shape} frame={frame} />
              </Stage>
            ))}
          </div>
        </Figure>
        <Callout kind="note" className="mt-6">
          The three questions are linked. F is a tautology exactly when ¬F is a contradiction, so “is it always true?” and “can
          it ever be true?” are one question in two forms. SAT solvers answer only the second one, and still decide both.
        </Callout>
      </LessonSection>

      <LessonSection id="your-turn" step={4} title="Your turn: tabulate a formula">
        <Prose className="mb-6">
          <p>Type any formula with up to four variables and play its table. The verdict comes from the last column.</p>
        </Prose>
        <YourTurn />
      </LessonSection>

      <LessonSection id="arguments" step={5} title="Checking an argument">
        <Prose>
          <p>
            An argument is <strong>valid</strong> when its conclusion is true in every row where all its premises are. Join
            the premises with ∧ and point them at the conclusion with →, and the argument is valid exactly when that formula
            is a tautology. Modus ponens passed. Here is an argument that sounds just as good, “if p then q; q; so p”:
          </p>
        </Prose>
        <Figure
          className="mt-6"
          caption="Row 2 is a counterexample: p is false and q is true, so both premises hold and the conclusion does not. If it rained the ground is wet, the ground is wet, so it rained? A sprinkler says no."
        >
          <Stage className="flex items-center justify-center">
            <TruthTableViewStatic shape={FALLACY_TABLE.shape} frame={{ ...FALLACY_TABLE.frame, rowMarks: { 1: "focus" } }} />
          </Stage>
        </Figure>
        <FactTable className="mt-6" head={["Argument form", "Shape", "Verdict"]} rows={FORMS} />
      </LessonSection>

      <LessonSection id="using" step={6} title="Using it well">
        <Prose>
          <p>
            A truth table is complete and simple, and it grows fast: 10 variables make 1,024 rows, 30 make over a billion, and
            the conditions in a real configuration file or a chip design can have thousands. Past a few dozen variables,
            nobody builds the table. SAT solvers search the same rows cleverly instead, skipping huge blocks at a time. And a
            table cannot help at all once a formula speaks about infinitely many cases; that is where{" "}
            <TextLink to="/logic/formal-proofs">formal proofs</TextLink> take over.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          A truth table is also a list of test cases. For a condition like <code>isAdmin || (isOwner &amp;&amp; !isLocked)</code>,
          each row is an input to try, and the last column is the expected answer. Safety-critical code (avionics, under the
          MC/DC rule) must show that each variable on its own can flip the outcome: pick pairs of rows that differ in one
          variable and in the last column.
        </Callout>
      </LessonSection>
    </>
  );
}
