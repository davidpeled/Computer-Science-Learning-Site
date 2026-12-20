import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, TruthTableVisualizer } from "@cs/logic-shared";
import { TARGET } from "./lesson-data";
import { SYMMETRY_SOURCE } from "./source";
import { DEFINABILITY_TABLE, recordDefinability } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const RUN = recordDefinability(TARGET);

const LIMITS: [string, string, string][] = [
  ["The domain is finite", "No (compactness)", "Yes"],
  ["The graph is connected", "No", "Yes: every set closed under E is everything or nothing"],
  ["The domain has an even number of elements", "No", "Yes: there is a pairing of all elements"],
  ["x and y are joined by a path", "No (in all graphs at once)", "Yes"],
  ["x has exactly 3 neighbours", "Yes", "Yes"],
];

const ARITHMETIC: [string, string][] = [
  ["Every computable set is definable", "In (ℕ, +, ×), each set a program can decide has a formula: “n is prime”, “n is the number of a proof”. This is what Gödel's theorem needs."],
  ["Truth is not definable (Tarski)", "No formula True(x) holds exactly of the Gödel numbers of the true sentences of arithmetic. The diagonal argument would turn it into a liar sentence, “this sentence is false”."],
  ["Definable is not decidable", "Formulas with ∀ and ∃ over numbers define sets no program decides, such as the programs that halt."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            In a fixed structure, a formula φ(x) with one free variable picks out a set: the elements where it is true. A set is{" "}
            <strong>definable</strong> when some formula picks out exactly it. Definability asks what a language can single out,
            which is the same question as what a query language can select: a <code>WHERE</code> clause is a formula, and the
            rows it returns are the set it defines.
          </p>
          <p>
            Showing that a set <em>is</em> definable takes one formula. Showing that it is <em>not</em> is harder, since there are
            infinitely many formulas to rule out. The simplest tool is symmetry.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A symmetry of the structure (an automorphism) moves every definable set onto itself. A set that some symmetry moves
          cannot be defined by any formula.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="symmetry" step={2} title="Watch it work">
        <TruthTableVisualizer
          label="Defining sets in a path, and the symmetry that rules one out, step by step"
          shape={DEFINABILITY_TABLE}
          timeline={RUN}
          code={{ source: SYMMETRY_SOURCE, lang: "typescript", label: "symmetry.ts" }}
        />
        <Callout kind="note" className="mt-6">
          The argument works for every formula at once because an automorphism respects everything the language can say: it
          keeps E, it keeps =, and the truth of ¬, ∧ and the quantifiers is built from those. A proof by induction on formulas
          makes it exact. The same argument shows that in (ℤ, &lt;) no single number is definable: shifting by one is a
          symmetry.
        </Callout>
      </LessonSection>

      <LessonSection id="first-vs-second" step={3} title="What first-order logic cannot define">
        <Prose className="mb-6">
          <p>
            Some properties fail to be definable not in one structure but in all of them together: no single first-order
            sentence is true in exactly the connected graphs. The proofs use{" "}
            <TextLink to="/logic/compactness">compactness</TextLink>, or games between two players who try to tell two
            structures apart in a fixed number of moves (Ehrenfeucht–Fraïssé games). Second-order logic can say all of these:
          </p>
        </Prose>
        <FactTable head={["Property", "First-order", "Second-order"]} rows={LIMITS} />
      </LessonSection>

      <LessonSection id="arithmetic" step={4} title="Definability in arithmetic">
        <FactTable head={["Fact", "Why it matters"]} rows={ARITHMETIC} />
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            When a query or a rule cannot tell two records apart, it will always treat them the same: that is the symmetry
            argument, in practice. If two users with identical attributes must get different answers, the schema needs a field
            that distinguishes them, such as an id (a constant naming a, as in the player). And when a requirement such as “these
            accounts are all connected” cannot be written as a plain query, it is not a lack of cleverness: first-order queries
            cannot say it, and you need recursion (a fixpoint), as in the{" "}
            <TextLink to="/logic/second-order-logic">second-order logic</TextLink> lesson.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
