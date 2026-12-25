import { Callout, CodeBlock, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { AutomatonVisualizer, TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/formal-verification-shared";
import { LOOP_SOURCE, SMTLIB_SOURCE } from "./source";
import { DISTANCE_SHAPE, recordDifference, recordSolver, SOLVER_SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SOLVER = recordSolver();
const DIFFERENCE = recordDifference();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A <TextLink to="/logic/sat-solving">SAT solver</TextLink> is very good at true and false, and knows nothing else. Ask it
            whether “x &lt; 3” and “x &gt; 5” can both be true, and it says yes: to a SAT solver they are two letters with nothing
            to do with each other.
          </p>
          <p>
            So give it a partner who knows numbers. One of them picks which statements to make true, the other checks whether that is
            possible, and they talk until they agree. This is <strong>SMT solving</strong>, short for satisfiability modulo
            theories. A “theory” is whatever the partner knows about: whole numbers, arrays, machine words.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          The SAT solver handles “and”, “or” and “not”. The theory solver handles what the statements mean. When the second says no,
          it says why, and the reason becomes a new clause for the first.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="loop" step={2} title="Watch the two solvers talk">
        <Prose className="mb-6">
          <p>
            Two jobs for one printer. The rules mix logic (one job comes first, <em>or</em> the other does) with arithmetic (a job
            takes time):
          </p>
        </Prose>
        <TraceVisualizer label="A SAT solver and a number solver taking turns, step by step" shape={SOLVER_SHAPE} timeline={SOLVER} code={{ source: LOOP_SOURCE, lang: "typescript", label: "smt.ts" }} />
        <Callout kind="note" className="mt-6">
          This is the simple form of a method called DPLL(T). Real solvers do not wait for a complete choice. They ask the theory
          after every few decisions, and it can also answer “then this must be true as well”.
        </Callout>
      </LessonSection>

      <LessonSection id="numbers" step={3} title="Inside the number solver">
        <Prose className="mb-6">
          <p>
            How did the partner know that no numbers fit? All our facts compare two times and a constant. For facts like that there
            is a picture, and the answer is a path in it:
          </p>
        </Prose>
        <AutomatonVisualizer label="Facts about times as a graph, and a circle that proves them impossible, step by step" shape={DISTANCE_SHAPE} timeline={DIFFERENCE} />
      </LessonSection>

      <LessonSection id="proving" step={4} title="Proving by failing to refute">
        <Prose className="mb-6">
          <p>
            A solver looks for values. To <em>prove</em> a claim, ask it for values that make the claim false. If there are none, the
            claim holds for all values. Here is the clamp from{" "}
            <TextLink to="/formal-verification/weakest-preconditions">the last lesson</TextLink> in SMT-LIB, the language most
            solvers read:
          </p>
        </Prose>
        <CodeBlock code={SMTLIB_SOURCE} lang="pseudo" label="clamp.smt2" />
        <Prose className="mt-6">
          <p>
            The answer “unsat” is the proof. Delete the line <code>(assert (&lt;= lo hi))</code> and the answer becomes “sat”, with
            values such as lo = 1 and hi = 0: a failing test case that nobody had to think of.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="theories" step={5} title="Theories for code">
        <FactTable
          head={["Theory", "Example", "Used for"]}
          rows={[
            ["Linear arithmetic", "2*i + 1 ≤ n", "Indexes, bounds, counters"],
            ["Bit-vectors", "x + y on 32 bits, with overflow", "Machine numbers, crypto, compilers"],
            ["Arrays", "Reading what was just written gives it back", "Memory, lists, maps"],
            ["Uninterpreted functions", "If x = y then f(x) = f(y)", "Calls whose body does not matter"],
          ]}
        />
        <Callout kind="warn" className="mt-6">
          The choice of theory is part of the claim. “If lo ≤ hi then lo ≤ (lo + hi) / 2” is true for whole numbers. For 32-bit
          machine numbers it is false, because lo + hi can overflow and turn negative. That exact bug sat in the binary search of the
          Java library for about nine years, until 2006.
        </Callout>
      </LessonSection>

      <LessonSection id="limits" step={6} title="What to expect from a solver">
        <Prose>
          <ul>
            <li>
              <strong>Three answers.</strong> Sat, unsat and <em>unknown</em>. Linear arithmetic over whole numbers can always be
              decided. As soon as variables are multiplied with each other it cannot in general, and solvers give up on some
              questions.
            </li>
            <li>
              <strong>“For all” is hard.</strong> A claim such as “for every index i, …” has to be tried with well-chosen values of i,
              and the solver may pick the wrong ones. It is a common reason for a proof that works today and times out after a small
              edit.
            </li>
            <li>
              <strong>Speed is hard to predict.</strong> Most questions from program checks take milliseconds, and the next one, which
              looks the same, may take an hour.
            </li>
          </ul>
          <p>
            Well-known solvers are Z3 and cvc5. They work inside program verifiers, tools that search for inputs reaching a certain
            line (symbolic execution), and checkers for cloud access rules.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
