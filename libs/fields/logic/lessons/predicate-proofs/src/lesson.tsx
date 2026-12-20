import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TreeVisualizer } from "@cs/visualization";
import { FactTable, TruthTableVisualizer } from "@cs/logic-shared";
import { showFo } from "./first-order";
import { BAD_TERM, GOOD_TERM, HYPOTHESES, PHI, PROOF } from "./lesson-data";
import { SUBSTITUTE_SOURCE } from "./source";
import { proofTable, recordProof, recordSubstitution, substitutionTree } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SUBSTITUTION = recordSubstitution(PHI, "x", [GOOD_TERM, BAD_TERM]);
const SUBSTITUTION_SHAPE = substitutionTree(PHI);
const PROOF_RUN = recordProof(PROOF, HYPOTHESES);

const RULES: [string, string, string][] = [
  ["A1 to A3", "Every instance, now with first-order formulas for φ, ψ, χ", "The propositional part"],
  ["A4", "∀x φ → φ[t/x], when t is free for x in φ", "What holds for all holds for t"],
  ["A5", "∀x (φ → ψ) → (φ → ∀x ψ), when x is not free in φ", "Move ∀ past a formula that does not mention x"],
  ["MP", "From φ and φ → ψ, conclude ψ", "Modus ponens, as before"],
  ["Gen", "From φ, conclude ∀x φ, when x is not free in a hypothesis", "Proved for an arbitrary x, so for every x"],
];

const THEOREMS: [string, string][] = [
  ["Soundness", "Every provable formula is true in every structure. Same proof as before: each axiom is valid, and MP and Gen keep validity."],
  ["Completeness (Gödel, 1929)", "Γ ⊨ φ implies Γ ⊢ φ: if φ is true in every structure where Γ is, there is a proof. The proof builds a model out of the terms themselves (Henkin's construction)."],
  ["Compactness", "If every finite part of Γ has a model, Γ has one. Proofs are finite, so it follows from completeness, as in propositional logic."],
  ["Undecidability (Church and Turing, 1936)", "There is no algorithm that decides whether ⊢ φ. Provable formulas can be listed by trying every proof, but a formula with no proof may keep the search running forever."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            With quantifiers, truth tables are gone: ∀x ranges over every element of a structure, and a structure can be
            infinite. Proofs are what is left, and the predicate calculus extends the{" "}
            <TextLink to="/logic/formal-proofs">propositional one</TextLink> with two things: an axiom that lets you use a ∀
            (drop it and put any term in place of the variable), and a rule that lets you prove one (show it for an arbitrary
            element).
          </p>
          <p>
            Both rest on <strong>substitution</strong>, φ[t/x], “φ with t in place of x”. It sounds like find and replace, and it
            almost is. The catch is that only the <em>free</em> occurrences of x are replaced, and that t must not be
            <em> captured</em>: a variable of t must not land under a quantifier that binds it.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          To use ∀x φ, put a term in place of x, as long as it is not captured. To prove ∀x φ, prove φ about an x you assumed
          nothing about.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="substitution" step={2} title="Substitution and capture">
        <Prose className="mb-6">
          <p>
            Read L(a, b) as a &lt; b on the natural numbers. φ(x) = {showFo(PHI)} says “if x is above 0, something is above x”,
            true for every x. Substituting z is fine. Substituting y is not:
          </p>
        </Prose>
        <TreeVisualizer
          label={`Substituting ${GOOD_TERM.name}, then ${BAD_TERM.name}, for x in ${showFo(PHI)}`}
          shape={SUBSTITUTION_SHAPE}
          timeline={SUBSTITUTION}
          code={{ source: SUBSTITUTE_SOURCE, lang: "typescript", label: "substitute.ts" }}
        />
        <Callout kind="note" className="mt-6">
          Blindly replacing would give L(0, y) → ∃y L(y, y), “if y is above 0, some number is below itself”, which is false for
          y = 1. The cure is to rename the bound variable first: ∃y L(x, y) means the same as ∃w L(x, w), and w is safe. Every
          compiler does this when it inlines a function (it is called capture-avoiding substitution), and every hygienic macro
          system exists to avoid this exact bug.
        </Callout>
      </LessonSection>

      <LessonSection id="rules" step={3} title="The rules">
        <FactTable head={["Name", "Rule", "Says"]} rows={RULES} />
        <Callout kind="note" className="mt-6">
          The side condition on Gen is what makes it safe. From the hypothesis P(x) alone (“x is a P”), Gen would give ∀x P(x)
          (“everything is a P”), which does not follow. Because x is free in the hypothesis, the proof did assume something
          about x, so Gen is refused.
        </Callout>
      </LessonSection>

      <LessonSection id="proof" step={4} title="A proof with quantifiers">
        <TruthTableVisualizer label="Checking a proof with quantifiers, line by line" shape={proofTable(PROOF)} timeline={PROOF_RUN} />
      </LessonSection>

      <LessonSection id="theorems" step={5} title="Sound, complete, compact, undecidable">
        <Prose className="mb-6">
          <p>
            The predicate calculus keeps the good news of the propositional one, except for one thing. Here a structure takes
            the place of a row of the truth table: Γ ⊨ φ means φ is true in every structure (and every assignment of its free
            variables) in which all of Γ is true.
          </p>
        </Prose>
        <FactTable head={["Theorem", "Says"]} rows={THEOREMS} />
      </LessonSection>

      <LessonSection id="using" step={6} title="Using it well">
        <Prose>
          <p>
            “Take an arbitrary user u; show the rule holds for u; so it holds for all users” is Gen, and it is how every
            correctness argument about code goes. The arbitrary u must really be arbitrary: if the argument used something
            about u (that it was the admin, that it was the first in the list), the conclusion does not generalize. That is the
            side condition, in plain words.
          </p>
          <p>
            Undecidability is why first-order provers can run forever, and why tools that must always answer (type checkers,
            SQL engines, SMT solvers) work in carefully chosen fragments that are decidable.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Model theory, the{" "}
          <TextLink to="/logic/models-and-theories">next part</TextLink>, takes the other side of completeness: instead of
          proofs from axioms, it studies the structures in which the axioms are true.
        </Callout>
      </LessonSection>
    </>
  );
}
