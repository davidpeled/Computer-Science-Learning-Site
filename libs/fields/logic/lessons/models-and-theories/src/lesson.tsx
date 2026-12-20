import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { GraphVisualizer, Stage } from "@cs/visualization";
import { FactTable, TruthTableViewStatic } from "@cs/logic-shared";
import { CANDIDATES, CHECKED } from "./lesson-data";
import { MODEL_SOURCE } from "./source";
import { CANDIDATE_TABLE, candidateFrame, graphShape, recordCheck } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const CHECK = recordCheck(CHECKED);
const CHECKED_SHAPE = graphShape(CHECKED);
const TABLE = CANDIDATE_TABLE(CANDIDATES.length);
const TABLE_FRAME = candidateFrame(CANDIDATES);

const WORDS: [string, string, string][] = [
  ["Signature", "The symbols a theory may use: here one relation, E", "A schema: table and column names"],
  ["Structure", "A domain and a meaning for each symbol", "A database that fits the schema"],
  ["Theory T", "A set of sentences (axioms) in that signature", "The constraints"],
  ["Model of T", "A structure in which every axiom is true", "A database that passes every constraint"],
  ["T ⊨ σ", "σ is true in every model of T: a consequence", "A rule the constraints already guarantee"],
];

const IDEAS: [string, string][] = [
  ["Isomorphism", "Two structures that differ only in the names of their elements satisfy exactly the same sentences. A square drawn with a, b, c, d and one drawn with 1, 2, 3, 4 are the same model."],
  ["Elementary equivalence", "Structures that satisfy the same sentences. Isomorphic ones are, but so are some that are not: (ℚ, <) and (ℝ, <) agree on every first-order sentence, although one is countable and the other is not."],
  ["Complete theory", "A theory that settles every sentence: for each σ, T ⊨ σ or T ⊨ ¬σ. T on this page is not complete: it says nothing about whether there are 4 vertices or 5."],
  ["Categorical", "A theory with only one model, up to isomorphism. With an infinite model, first-order theories never are: by the Löwenheim–Skolem theorem, they have models of every infinite size."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Proof theory starts from axioms and asks what can be derived. <strong>Model theory</strong> starts from the same
            axioms and asks a different question: which <em>structures</em> make them true? A set of axioms, called a{" "}
            <strong>theory</strong>, is a specification, and its <strong>models</strong> are everything that meets it.
          </p>
          <p>
            Our theory T talks about graphs. Its signature is one relation, E(x, y), “an edge joins x and y” (in a graph E is
            symmetric and no vertex is joined to itself; a drawing guarantees both). T has two axioms:
          </p>
          <ul>
            <li>(1) ∀x ∃y E(x, y): no vertex is alone.</li>
            <li>(2) ¬∃x ∃y ∃z (E(x, y) ∧ E(y, z) ∧ E(x, z)): there is no triangle.</li>
          </ul>
        </Prose>
        <FactTable className="mt-6" head={["Word", "Means", "In a database"]} rows={WORDS} />
        <KeyIdea className="mt-6">
          A theory is a list of requirements; a model is anything that satisfies all of them. Checking one structure means
          finding a witness for every ∃ that must hold, and showing that no counterexample exists for any ∀.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="check" step={2} title="Checking a structure">
        <GraphVisualizer
          label={`Checking whether ${CHECKED.name} is a model of T, step by step`}
          shape={CHECKED_SHAPE}
          timeline={CHECK}
          strip="Has a neighbour"
          code={{ source: MODEL_SOURCE, lang: "typescript", label: "check-model.ts" }}
        />
        <Callout kind="note" className="mt-6">
          This works because the structure is finite: each quantifier is a loop over five vertices. For an infinite structure
          (all integers, all strings) no loop finishes, and satisfaction is a mathematical definition, not an algorithm. That is
          the gap between truth in a model and what a program can compute.
        </Callout>
      </LessonSection>

      <LessonSection id="models" step={3} title="Which structures are models">
        <Prose className="mb-6">
          <p>The same check on four more structures. A theory usually has many models, and they can look quite different:</p>
        </Prose>
        <Stage className="flex items-center justify-center">
          <TruthTableViewStatic shape={TABLE} frame={TABLE_FRAME} />
        </Stage>
        <Prose className="mt-6">
          <p>
            A <strong>consequence</strong> of T is a sentence true in every model, not just the ones we drew. For example, T ⊨
            ∃x ∃y ¬(x = y): there are at least two vertices, since every vertex has a neighbour other than itself. To show a
            sentence is <em>not</em> a consequence, one model is enough: C4 shows that T does not imply “there are exactly five
            vertices”. By <TextLink to="/logic/predicate-proofs">completeness</TextLink>, the consequences are exactly the
            sentences T proves.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="ideas" step={4} title="Four ideas of model theory">
        <FactTable head={["Idea", "Says"]} rows={IDEAS} />
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            Thinking in models is the everyday way to test a specification. A database schema with constraints is a theory, and
            each valid database is a model. Asking “is there a model in which this bad thing happens?” is what tools such as
            Alloy and SMT solvers do: they search for a small model of the constraints plus the bad property, and if they find
            one, it is a concrete counterexample to show the user.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          When a constraint does not imply what you expected, look for the smallest model that breaks it: one strange
          structure is a better bug report than any proof attempt.
        </Callout>
      </LessonSection>
    </>
  );
}
