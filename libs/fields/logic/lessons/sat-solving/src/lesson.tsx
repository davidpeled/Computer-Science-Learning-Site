import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TreeVisualizer } from "@cs/visualization";
import { FactTable, TruthTableVisualizer } from "@cs/logic-shared";
import { showClause } from "./dpll";
import { IMPOSSIBLE, PACKAGE_CLAUSES, PACKAGES } from "./lesson-data";
import { DPLL_SOURCE } from "./source";
import { clauseTable, recordDpll, recordSearch, searchNodes, searchTree } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const PACKAGE_TABLE = clauseTable(PACKAGE_CLAUSES);
const PACKAGE_RUN = recordDpll(PACKAGE_CLAUSES);
const TREE = searchTree(searchNodes(IMPOSSIBLE));
const TREE_RUN = recordSearch(IMPOSSIBLE);

const RULES = PACKAGES.map(({ clause, rule }, index) => [`C${index + 1}`, rule, showClause(clause)]);

const QUESTIONS: [string, string, string][] = [
  ["Can these packages be installed together?", "The rules above", "Which versions to install"],
  ["Are these two conditions the same?", "They give different answers", "An input where they differ"],
  ["Can this program break its assertion within 10 steps?", "10 steps of the program, and the assertion fails", "The steps that break it"],
  ["Is there a timetable with no clashes?", "Every class has a slot, and no two that clash share one", "The timetable"],
];

const MODERN: [string, string][] = [
  ["Clause learning", "Work out which guesses caused a conflict and add a clause that forbids that combination, so it is never tried again."],
  ["Backjumping", "Go back to the guess that caused the conflict, not just to the latest one."],
  ["Choosing well", "Guess the variables that appear in recent conflicts first."],
  ["Restarts", "Start over now and then, and keep the learned clauses."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Can this formula be true at all? A <TextLink to="/logic/truth-tables">truth table</TextLink> answers that, but every
            variable doubles its rows, and at 50 variables there are over a quadrillion. This question is called{" "}
            <strong>SAT</strong>, and programs that answer it, SAT solvers, handle many real problems with a million variables.
          </p>
          <p>
            They read a formula in <TextLink to="/logic/normal-forms">CNF</TextLink>: a list of <strong>clauses</strong> that must
            all be true, where each clause needs at least one true <strong>literal</strong> (a variable or its negation). You solve
            a sudoku the same way. Fill in every cell that has only one option left, and guess only when there is none.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Follow what is forced. When nothing is, guess one value. When a clause becomes false, undo the guess and take the other
          value. If both fail, there is no solution.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it solve a package install">
        <Prose>
          <p>
            A package manager has to pick versions that fit together. Give each package a variable that means “install it”, and each
            rule becomes one clause. “Version 2 needs library b” is a → b, which is ¬a ∨ b:
          </p>
        </Prose>
        <FactTable className="my-6" head={["Clause", "Rule", "As literals"]} rows={RULES} />
        <TruthTableVisualizer
          label="DPLL choosing which packages to install, step by step"
          shape={PACKAGE_TABLE}
          timeline={PACKAGE_RUN}
          code={{ source: DPLL_SOURCE, lang: "typescript", label: "solve.ts" }}
        />
        <Callout kind="note" className="mt-6">
          This is the DPLL algorithm. Davis and Putnam described a first version in 1960, and Davis, Logemann and Loveland turned it
          into this search in 1962. The forced moves are called <strong>unit propagation</strong>, and solvers spend most of their time there.
        </Callout>
      </LessonSection>

      <LessonSection id="unsat" step={3} title="When the answer is no">
        <Prose className="mb-6">
          <p>
            A yes comes with an assignment you can check. A no has to rule out every assignment. Here are six clauses that cannot
            all be true: {IMPOSSIBLE.map((clause) => `(${showClause(clause)})`).join(" ∧ ")}. Each guess splits the search in two:
          </p>
        </Prose>
        <TreeVisualizer label="A search in which every branch fails, step by step" shape={TREE} timeline={TREE_RUN} code={{ source: DPLL_SOURCE, lang: "typescript", label: "solve.ts" }} />
        <Callout kind="note" className="mt-6">
          “Unsatisfiable” is often the answer you hope for. To show that a claim is always true, ask the solver for a case where it
          is false. If there is none, the claim is proved. Here is the link to a{" "}
          <TextLink to="/logic/truth-tables">tautology</TextLink>: φ is one exactly when ¬φ is unsatisfiable.
        </Callout>
      </LessonSection>

      <LessonSection id="questions" step={4} title="Turning a question into clauses">
        <Prose>
          <p>
            You rarely write a solver. You write the clauses, and hand them to one. The trick is to describe what a solution looks
            like, not how to find it:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Question", "What you ask for", "What a yes gives you"]} rows={QUESTIONS} />
        <Callout kind="tip" className="mt-6">
          The second and third rows are how hardware and software get checked. Describe the system and a violation of the rule, and
          let the solver look for it. A yes is a bug with a recipe to reproduce it. A no means there is no such bug, within the
          number of steps you asked about.
        </Callout>
      </LessonSection>

      <LessonSection id="modern" step={5} title="What modern solvers add">
        <Prose>
          <p>
            Plain DPLL forgets why a branch failed and can run into the same dead end many times. Solvers since the late 1990s
            remember. This is called CDCL, conflict-driven clause learning:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Addition", "What it does"]} rows={MODERN} />
        <Prose className="mt-6">
          <p>
            None of this changes the worst case. SAT is <TextLink to="/complexity/np-complete">NP-complete</TextLink>, no known
            algorithm is fast on every formula, and small formulas exist that defeat every solver. Problems that come from real
            systems tend to have structure, with many forced moves, and that is what solvers exploit. When rules need numbers or
            arrays and not only true and false, <TextLink to="/formal-verification/smt-solving">SMT solvers</TextLink> such as Z3 put a SAT solver together with solvers for
            those.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
