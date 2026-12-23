import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, show, TruthTableVisualizer } from "@cs/logic-shared";
import { DE_MORGAN, READ_OFF, REWRITE } from "./lesson-data";
import { LAWS, toCnfPasses } from "./normal";
import { comparison, readOff, readOffShape, recordEquivalence, recordReadOff } from "./timeline";
import { YourTurn } from "./your-turn";

/** Recorded once when the lesson module loads, not on every render. */
const DE_MORGAN_SHAPE = comparison(DE_MORGAN.left, DE_MORGAN.right).shape;
const DE_MORGAN_RUN = recordEquivalence(DE_MORGAN.left, DE_MORGAN.right);
const READ_OFF_RUN = recordReadOff(READ_OFF);
const READ_OFF_SHAPE = readOffShape(READ_OFF);
const FORMS = readOff(READ_OFF);
const PASSES = toCnfPasses(REWRITE);

const LAW_ROWS = LAWS.map((law) => [law.name, `${show(law.left)} ≡ ${show(law.right)}`, law.use]);
const PASS_ROWS = PASSES.map((pass) => [pass.name, pass.rule, show(pass.formula)]);

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            <code>!(isAdmin &amp;&amp; isOwner)</code> and <code>!isAdmin || !isOwner</code> look different, and they always
            give the same answer. Two formulas are <strong>equivalent</strong>, written ≡, when they have the same value under
            every assignment: the same last column in a truth table. You can swap one for the other anywhere, which is what a
            refactoring of a condition does, and what a compiler does when it simplifies one.
          </p>
          <p>
            Equivalences also let you put any formula into a <strong>normal form</strong>, a fixed shape that a program can rely
            on. SAT solvers read only CNF, an “and” of “or”s; circuit designers and spreadsheets of rules often use DNF, an “or”
            of “and”s.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Equivalent formulas agree in every row of the truth table. A handful of laws (De Morgan's above all) rewrite a formula
          into an equivalent one, step by step, until it has the shape you need.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="check" step={2} title="Checking an equivalence">
        <Prose className="mb-6">
          <p>
            De Morgan's law says that “not both” is the same as “one or the other is false”: {show(DE_MORGAN.left)} ≡{" "}
            {show(DE_MORGAN.right)}. Put both formulas in one table and compare their columns row by row:
          </p>
        </Prose>
        <TruthTableVisualizer label={`Checking ${show(DE_MORGAN.left)} ≡ ${show(DE_MORGAN.right)}, step by step`} shape={DE_MORGAN_SHAPE} timeline={DE_MORGAN_RUN} />
      </LessonSection>

      <LessonSection id="laws" step={3} title="The laws">
        <Prose>
          <p>
            Each of these was checked exactly like that, with a truth table, and each holds for any formulas in place of p, q and
            r. They are the moves you can make on a condition without changing what it means:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Law", "Equivalence", "In code"]} rows={LAW_ROWS} />
        <Callout kind="tip" className="mt-6">
          De Morgan's laws are the ones you use every week. To negate a condition, flip every ∧ to ∨ (and back), and negate each
          part: the opposite of <code>age &gt;= 18 &amp;&amp; hasTicket</code> is <code>age &lt; 18 || !hasTicket</code>. The
          same law turns SQL's <code>NOT (a AND b)</code> into <code>NOT a OR NOT b</code>.
        </Callout>
      </LessonSection>

      <LessonSection id="read-off" step={4} title="Normal forms from a table">
        <Prose className="mb-6">
          <p>
            Any truth table can be written back as a formula. A <strong>literal</strong> is a variable or its negation. The DNF
            takes one “and” of literals per true row; the CNF takes one “or” of literals, a <strong>clause</strong>, per false
            row. Here is {show(READ_OFF)}, “p needs q, and q needs r”:
          </p>
        </Prose>
        <TruthTableVisualizer label={`Reading the DNF and CNF of ${show(READ_OFF)} off its table, step by step`} shape={READ_OFF_SHAPE} timeline={READ_OFF_RUN} />
        <Callout kind="note" className="mt-6">
          Both forms are equivalent to the formula, and both are correct, but they are rarely the shortest. The DNF read off
          here is {FORMS.dnf}; the CNF is {FORMS.cnf}. Read straight off the table, a formula with n variables can need up to
          2ⁿ⁻¹ terms, and finding the shortest form is a hard problem in its own right (it is what logic minimizers like
          Karnaugh maps and Espresso do).
        </Callout>
      </LessonSection>

      <LessonSection id="rewrite" step={5} title="CNF by rewriting">
        <Prose>
          <p>
            Without building the table, three passes of the laws turn any formula into CNF. Each pass gives an equivalent formula,
            so the last one still means {show(REWRITE)}:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Pass", "Law used", "Formula after it"]} rows={PASS_ROWS} />
        <Callout kind="note" className="mt-6">
          The third pass can blow up: distributing (a₁ ∧ b₁) ∨ (a₂ ∧ b₂) ∨ … ∨ (aₙ ∧ bₙ) gives 2ⁿ clauses. Real SAT tools avoid it
          with the <strong>Tseitin transformation</strong>: give each part of the formula a new variable and write a few short
          clauses that tie it to its children. The result is not equivalent (it has more variables), but it is satisfiable
          exactly when the original is, and its size grows only linearly.
        </Callout>
      </LessonSection>

      <LessonSection id="your-turn" step={6} title="Your turn: same or different?">
        <Prose className="mb-6">
          <p>
            Type two formulas and check them row by row. When they are not equivalent, the player stops at the first row where
            they differ: that assignment is your counterexample.
          </p>
        </Prose>
        <YourTurn />
      </LessonSection>

      <LessonSection id="using" step={7} title="Using it well">
        <Prose>
          <p>
            In code, use equivalences to make a condition say what you mean: <code>!(a || b)</code> reads better as{" "}
            <code>!a &amp;&amp; !b</code> when it guards an early return, and a nested <code>if (a) {"{"} if (b) …</code> is{" "}
            <code>a &amp;&amp; b</code>. When you are not sure a rewrite is safe, build the small truth table, or let a test
            enumerate the rows for you.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Reading a DNF off any truth table proves that ¬, ∧ and ∨ are enough to write every truth function: the set of
          connectives is <strong>complete</strong>. Since p ∧ q is ¬(p → ¬q) and p ∨ q is ¬p → q, ¬ and → alone are complete
          too, which is why the <TextLink to="/logic/formal-proofs">formal proofs</TextLink> lesson needs no other
          connectives. CNF, for its part, is the input format of every{" "}
          <TextLink to="/logic/sat-solving">SAT solver</TextLink>.
        </Callout>
      </LessonSection>
    </>
  );
}
