import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TreeVisualizer } from "@cs/visualization";
import { FactTable, parseClause, showClause } from "@cs/logic-shared";
import { PREMISES, PROOF } from "./lesson-data";
import { resolve } from "./resolve";
import { RESOLVE_SOURCE } from "./source";
import { buildProof, recordProof } from "./timeline";
import { YourTurn } from "./your-turn";

/** Recorded once when the lesson module loads, not on every render. */
const CLAUSES = PREMISES.map((premise) => premise.clause);
const PROOF_SHAPE = buildProof(CLAUSES, PROOF).shape;
const RUN = recordProof(CLAUSES, PROOF, "r");

/** Each resolvent is computed by the rule itself. */
const EXAMPLES = (
  [
    ["p ∨ q", "¬p ∨ r", "Cancel p"],
    ["¬p ∨ q", "p", "Modus ponens: p → q and p give q"],
    ["p ∨ q ∨ r", "¬q ∨ s", "Cancel q, keep the rest of both"],
    ["p", "¬p", "A contradiction"],
    ["p ∨ q", "¬p ∨ ¬q", "Two clashes: cancelling one leaves q ∨ ¬q"],
  ] as const
).map(([a, b, note]) => {
  const result = resolve(parseClause(a), parseClause(b));
  return [a, b, result ? showClause(result.clause) : "None", note];
});

const PREMISE_ROWS = PREMISES.map((premise) => [showClause(premise.clause), premise.from]);

const COMPARE: [string, string, string][] = [
  ["Looks for", "An assignment that makes every clause true", "A contradiction among the clauses"],
  ["Answers quickly when", "The clauses are satisfiable", "The clauses are unsatisfiable"],
  ["Evidence it gives", "The assignment, easy to check", "The proof, a list of resolutions, easy to check"],
  ["How they meet", "CDCL learns a new clause after each conflict…", "…and every learned clause is a resolvent"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Suppose you know “if p then q” and “p is not true or q is”. Those say the same thing, and both are clauses. Now
            look at two clauses side by side: p ∨ q and ¬p ∨ r. Whatever p is, one of them has to get its truth from somewhere
            else. If p is false, the first needs q. If p is true, the second needs r. So q ∨ r must hold.
          </p>
          <p>
            That is the whole <strong>resolution rule</strong>: two clauses that clash on a variable (it is plain in one and
            negated in the other) give a new clause with that variable cancelled and everything else kept. Proofs by resolution
            work backwards: to prove a goal, add its negation to the facts and resolve until you reach the{" "}
            <strong>empty clause</strong> □, which can never be true. The facts and “not the goal” contradict each other, so the
            goal follows.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          From a ∨ x and b ∨ ¬x, conclude a ∨ b. This one rule, applied to clauses, is enough to prove that any unsatisfiable
          set of clauses is unsatisfiable: resolution is <em>refutation complete</em>.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="rule" step={2} title="The rule">
        <FactTable head={["Clause", "Clause", "Resolvent", "Why"]} rows={EXAMPLES} />
        <Callout kind="note" className="mt-6">
          The resolvent is a consequence, not an equivalent: every assignment that makes both clauses true makes it true, but
          not the other way round. Adding it to the list never changes whether the list can be satisfied, which is why a proof
          may add as many resolvents as it likes.
        </Callout>
      </LessonSection>

      <LessonSection id="proof" step={3} title="A proof, step by step">
        <Prose>
          <p>Prove r from p → q, q → r and p. Each fact becomes a clause, and the goal r goes in negated:</p>
        </Prose>
        <FactTable className="mt-6 mb-6" head={["Clause", "From"]} rows={PREMISE_ROWS} />
        <TreeVisualizer
          label="A resolution proof of r, step by step"
          shape={PROOF_SHAPE}
          timeline={RUN}
          code={{ source: RESOLVE_SOURCE, lang: "typescript", label: "resolve.ts" }}
        />
      </LessonSection>

      <LessonSection id="your-turn" step={4} title="Your turn: find the contradiction">
        <Prose className="mb-6">
          <p>
            Pick two clauses to resolve them. New clauses join the list and can be used again. You are done when you reach □.
            There is more than one way; the shortest takes three steps.
          </p>
        </Prose>
        <YourTurn />
      </LessonSection>

      <LessonSection id="dpll" step={5} title="Resolution and DPLL">
        <Prose>
          <p>
            <TextLink to="/logic/dpll">DPLL</TextLink> and resolution attack the same question from opposite sides:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["", "DPLL", "Resolution"]} rows={COMPARE} />
        <Callout kind="note" className="mt-6">
          Resolving every pair of clauses until nothing new appears (saturation) always finishes, because there are only
          finitely many clauses over n variables, but it can produce exponentially many. That is why practical provers choose
          their resolutions carefully, and why SAT solvers search and only resolve when a conflict tells them what to learn.
        </Callout>
      </LessonSection>

      <LessonSection id="using" step={6} title="Using it well">
        <Prose>
          <p>
            Resolution is the engine of logic programming. A Prolog or Datalog rule like <code>grandparent(X, Z) :- parent(X, Y),
            parent(Y, Z).</code> is a clause, a query is a negated goal, and answering it is a resolution proof, run one step at
            a time with the variables filled in as it goes. Automated theorem provers (Vampire, E) and the proof checkers behind
            tools like TLA+ and Isabelle use resolution on first-order clauses.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          A resolution proof is a certificate: a short list of steps that anyone can check, each one by looking at two clauses.
          When a SAT solver says “unsatisfiable” on a problem that matters (a chip design, a security policy), ask it for a proof
          (the DRAT format) and check that with an independent tool instead of trusting the solver.
        </Callout>
      </LessonSection>
    </>
  );
}
