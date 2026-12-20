import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, TruthTableVisualizer } from "@cs/logic-shared";
import { ENCODED, FORMULAS } from "./lesson-data";
import { DIAGONAL_SOURCE, NUMBER_SOURCE } from "./source";
import { diagonalTable, numberTable, recordDiagonal, recordNumbering } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const NUMBERING = recordNumbering(ENCODED);
const DIAGONAL = recordDiagonal();

const CASES: [string, string][] = [
  ["G is provable", "Then the system proves a sentence that says it is not provable: it proves something false. A sound system never does that."],
  ["G is not provable", "Then what G says is true. G is a true sentence of arithmetic that the system does not prove."],
];

const WHAT: [string, string][] = [
  ["First theorem", "Every consistent set of axioms for arithmetic that a program can list leaves some sentence that it neither proves nor refutes. (Gödel assumed a little more than consistency; Rosser removed the extra assumption in 1936.)"],
  ["Second theorem", "Such a system cannot prove its own consistency. “No proof of 0 = 1 exists” is a sentence of arithmetic, and it is one of the sentences left unproved."],
  ["Not a flaw of one system", "Add G as a new axiom, and the new system has its own unprovable sentence G′. No computable list of axioms captures all of arithmetic."],
  ["Not a contradiction with completeness", "Completeness says every sentence true in every model of the axioms is provable. G is true in the natural numbers but false in some other, strange model of the same axioms, so it is not a consequence of them."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            The completeness theorem promised that whatever follows from a set of axioms can be proved from them. It is natural
            to hope for more: one set of axioms for arithmetic, the natural numbers with + and ×, from which every true
            statement about them can be proved. In 1931 Gödel showed that this hope is impossible.
          </p>
          <p>
            The proof has two ideas. First, arithmetic can talk about itself: formulas and proofs can be coded as numbers, and
            “this is a proof of that” becomes a property of numbers. Second, a diagonal argument, the same one Cantor used to show
            there are more reals than integers and Turing used for the{" "}
            <TextLink to="/complexity/halting-problem">halting problem</TextLink>, builds a sentence that says of itself “I am
            not provable”.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Any consistent system of axioms for arithmetic that a computer can check has a true sentence it cannot prove: one that
          says, through its own Gödel number, that it has no proof.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="numbering" step={2} title="Formulas as numbers">
        <TruthTableVisualizer
          label={`Giving ${ENCODED} its Gödel number, symbol by symbol`}
          shape={numberTable([...ENCODED].length)}
          timeline={NUMBERING}
          code={{ source: NUMBER_SOURCE, lang: "typescript", label: "godel-number.ts" }}
          codeBeside
        />
        <Callout kind="note" className="mt-6">
          Every program already does this: source code is a string of bytes, and a string of bytes is a number. What Gödel
          showed is that the checks a compiler makes (is this a formula, is this a proof, does this line follow) can be
          written as formulas of arithmetic, using only +, × and quantifiers over numbers.
        </Callout>
      </LessonSection>

      <LessonSection id="diagonal" step={3} title="The diagonal">
        <Prose className="mb-6">
          <p>
            Here are the first {FORMULAS.length} formulas with one free variable, and which of their instances are provable.
            Build D by going down the diagonal and saying the opposite:
          </p>
        </Prose>
        <TruthTableVisualizer
          label="Building a sentence that says “I am not provable” by the diagonal, step by step"
          shape={diagonalTable(FORMULAS.length)}
          timeline={DIAGONAL}
          code={{ source: DIAGONAL_SOURCE, lang: "typescript", label: "diagonal.ts" }}
        />
      </LessonSection>

      <LessonSection id="theorem" step={4} title="Why G cannot be proved">
        <Prose className="mb-6">
          <p>Call that sentence G. Either the system proves G or it does not:</p>
        </Prose>
        <FactTable head={["If", "Then"]} rows={CASES} />
        <Prose className="mt-6">
          <p>
            So if the system proves only true sentences, G is true and unprovable. The table above is a picture, not the proof:
            Gödel's diagonal lemma builds G directly, for any property of formulas a formula can express, without assuming the
            list is printed somewhere.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["What it says", "In detail"]} rows={WHAT} />
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            Incompleteness is the logical twin of undecidability. If some program could decide every sentence of arithmetic, it
            would also decide whether programs halt, because “program p halts” is a sentence of arithmetic. So for programmers the
            theorem reads: no verifier, however clever, can prove every true property of every program. Verification tools
            succeed because real programs and real properties are usually far from the diagonal.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          The theorem is often stretched too far. It does not say that mathematics is inconsistent, that truth is relative, or
          that minds beat machines. It says something exact about computable sets of axioms strong enough for arithmetic.
        </Callout>
      </LessonSection>
    </>
  );
}
