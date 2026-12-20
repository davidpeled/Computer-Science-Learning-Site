import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, showClause, showClauses } from "@cs/logic-shared";
import { DpllVisualizer } from "./dpll-view";
import { CLAUSES, ORDER, UNSAT } from "./lesson-data";
import { DPLL_SOURCE } from "./source";
import { recordDpll } from "./timeline";
import { YourTurn } from "./your-turn";

/** Recorded once when the lesson module loads, not on every render. */
const RUN = recordDpll(CLAUSES, ORDER);
const UNSAT_RUN = recordDpll(UNSAT, ["p", "q"]);

const CLAUSE_ROWS = CLAUSES.map((clause, index) => [`C${index + 1}`, showClause(clause)]);

const MODERN: [string, string][] = [
  ["Clause learning (CDCL)", "After a conflict, work out which guesses caused it and add a new clause that forbids that mix, so the search never walks into it again"],
  ["Non-chronological backjumping", "Back up straight to the guess that caused the conflict, not just the most recent one"],
  ["Watched literals", "Watch only two literals per clause, so a new value touches a few clauses instead of all of them"],
  ["Branching heuristics (VSIDS)", "Guess the variables that showed up in recent conflicts first"],
  ["Restarts", "Throw away the guesses every so often, keep the learned clauses, and start again"],
];

const USES: [string, string][] = [
  ["Package managers", "Pick versions that satisfy every dependency constraint (Dart's pub, conda, openSUSE's zypper and many more)"],
  ["Hardware verification", "Prove a chip design never reaches a bad state, or find the input that does"],
  ["Software verification", "Bounded model checkers and symbolic execution turn a program's paths into clauses"],
  ["Planning and scheduling", "Timetables, configurations, puzzles like Sudoku: rules become clauses, a solution is an assignment"],
  ["SMT solvers (Z3, cvc5)", "Add numbers, arrays and strings on top of a SAT core; used by type checkers and test generators"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            The <strong>SAT problem</strong> asks: can this formula be true? Given clauses in CNF, find a value for every
            variable that makes all of them true, or show that none exists. A truth table answers by trying all 2ⁿ rows, which
            is hopeless for the thousands of variables in real problems. SAT is NP-complete, so no known method is fast on
            every input, and yet solvers handle millions of clauses from industry every day.
          </p>
          <p>
            The method behind them is <strong>DPLL</strong> (Davis, Putnam, Logemann and Loveland, 1962), and it is a smarter
            search. It guesses one variable at a time, but after every guess it asks the clauses what they now force. When a
            clause has only one way left to be true, that value is not a guess. And when a clause becomes false, every
            assignment that extends the current guesses is ruled out at once.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          DPLL is backtracking search plus unit propagation: guess a value, follow every value the clauses force, and on a
          conflict undo the last guess and try the other value.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="units" step={2} title="Clauses that force a value">
        <Prose>
          <p>
            A clause is an “or” of literals, so it is true as soon as one literal is. Under a partial assignment, a clause is in
            one of four states: <strong>true</strong> (some literal is true), <strong>false</strong> (every literal is false: a
            conflict), <strong>unit</strong> (every literal but one is false, so the last one must be true), or{" "}
            <strong>open</strong>. Here are the five clauses the player solves:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Clause", "Literals"]} rows={CLAUSE_ROWS} />
        <Callout kind="note" className="mt-6">
          Take C2, {showClause(CLAUSES[1]!)}. Once p is true, ¬p is false, and the only way left for C2 to be true is r. So r = T
          is forced. Setting r may in turn make another clause unit: propagation runs until nothing more is forced.
        </Callout>
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch DPLL">
        <Prose className="mb-6">
          <p>
            The tree shows the search: every guess is a branch, and every forced value hangs below the guess that caused it. The
            table shows each clause under the current values, with its true literals and false literals marked:
          </p>
        </Prose>
        <DpllVisualizer label={`DPLL solving ${showClauses(CLAUSES)}, step by step`} run={RUN} code={{ source: DPLL_SOURCE, label: "dpll.ts" }} />
      </LessonSection>

      <LessonSection id="unsat" step={4} title="When there is no answer">
        <Prose className="mb-6">
          <p>
            If every branch ends in a conflict, the formula is <strong>unsatisfiable</strong>. Here are four clauses that rule
            out each combination of p and q in turn, {showClauses(UNSAT)}:
          </p>
        </Prose>
        <DpllVisualizer label="DPLL on four clauses with no solution, step by step" run={UNSAT_RUN} />
        <Callout kind="tip" className="mt-6">
          “Unsatisfiable” is often the answer you want. To prove a rule always holds, ask a solver whether its negation can be
          true. If it cannot, the rule is a tautology, and the solver's search is the proof. The{" "}
          <TextLink to="/logic/resolution">resolution lesson</TextLink> shows how to write such a proof down.
        </Callout>
      </LessonSection>

      <LessonSection id="your-turn" step={5} title="Your turn: the order of guesses">
        <Prose className="mb-6">
          <p>
            DPLL is correct whatever variable it branches on, but not equally fast. Pick an order and compare how many guesses
            and conflicts it takes to solve the same six clauses.
          </p>
        </Prose>
        <YourTurn />
      </LessonSection>

      <LessonSection id="modern" step={6} title="What modern solvers add">
        <Prose>
          <p>
            Every solver in use today (MiniSat, Glucose, CaDiCaL, Kissat) still has DPLL's shape: guess, propagate, back up. What
            changed is how much each conflict teaches them:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Idea", "What it does"]} rows={MODERN} />
        <FactTable className="mt-6" head={["Where SAT is used", "How"]} rows={USES} />
        <Callout kind="tip" className="mt-6">
          You rarely write a solver. You write clauses: describe the problem as constraints, hand them to a library (PySAT, the
          Z3 or OR-Tools bindings, MiniSat), and read the assignment back. The hard part is the encoding, such as “at most one of
          these is true”, which is a clause ¬a ∨ ¬b for every pair.
        </Callout>
      </LessonSection>
    </>
  );
}
