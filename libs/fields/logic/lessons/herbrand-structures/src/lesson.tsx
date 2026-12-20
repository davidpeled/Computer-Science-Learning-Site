import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { FactTable, TruthTableVisualizer } from "@cs/logic-shared";
import { PARENT } from "./lesson-data";
import { LEAST_MODEL_SOURCE } from "./source";
import { ancestorTable, recordLeastModel, rounds } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const LEAST = recordLeastModel(PARENT);
const TABLE = ancestorTable(rounds(PARENT).length);

const UNIVERSE: [string, string, string][] = [
  ["Constants only", "ann, bob, cy, dee", "Four elements: a finite Herbrand universe"],
  ["Add a function s", "0, s(0), s(s(0)), …", "Every term is an element: an infinite universe, the natural numbers in disguise"],
  ["Two functions", "a, f(a), g(a), f(g(a)), …", "Every way to build a term, each a different element"],
];

const ASSUMPTIONS: [string, string, string][] = [
  ["Domain closure", "Every element has a name", "Only the people in the table exist"],
  ["Unique names", "Different names are different elements", "ann and bob are two people"],
  ["Closed world", "An atom not derived is false", "No row means no"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A structure for a language can be anything: numbers, graphs, sets far bigger than any language can name. Most of
            its elements may have no name at all. A <strong>Herbrand structure</strong> is the opposite extreme: its elements{" "}
            <em>are</em> the names. The domain is the set of all closed terms you can write with the language's constants and
            functions (the <strong>Herbrand universe</strong>), and each term stands for itself.
          </p>
          <p>
            Then there is nothing left to choose except which atoms are true. A Herbrand structure is just a set of atoms, like
            Parent(ann, bob). That is exactly what a database is: the rows of its tables.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Language", "Herbrand universe", "What it is"]} rows={UNIVERSE} />
        <KeyIdea className="mt-6">
          In a Herbrand structure every element is a name and every name is a different element, so a model is nothing more
          than the set of atoms that are true.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="least-model" step={2} title="The least model of a set of rules">
        <Prose className="mb-6">
          <p>
            Rules of the form “if these atoms are true, so is that one” (Horn clauses) have a special property: of all their
            Herbrand models, one is the smallest, contained in every other. It holds exactly the atoms the rules force, and it is
            computed by applying the rules until nothing changes. Here are two rules that define ancestors from parents:
          </p>
        </Prose>
        <TruthTableVisualizer
          label="Computing the least Herbrand model of the ancestor rules, round by round"
          shape={TABLE}
          timeline={LEAST}
          code={{ source: LEAST_MODEL_SOURCE, lang: "typescript", label: "ancestors.ts" }}
        />
        <Callout kind="note" className="mt-6">
          Could Anc(dee, ann) be true too? In some model of the rules, yes: making it true breaks neither rule. The rules do
          not force it, so it is not in the <em>least</em> model, and that is the one a database, Datalog or Prolog answers
          from.
        </Callout>
      </LessonSection>

      <LessonSection id="databases" step={3} title="Databases are Herbrand structures">
        <Prose className="mb-6">
          <p>A query engine treats its tables as a Herbrand structure, and that means three assumptions no general structure makes:</p>
        </Prose>
        <FactTable head={["Assumption", "Says", "In the database"]} rows={ASSUMPTIONS} />
      </LessonSection>

      <LessonSection id="herbrand-theorem" step={4} title="Herbrand's theorem">
        <Prose>
          <p>
            Why are names enough? For universal sentences (only ∀, no ∃), <strong>a set of them has a model if and only if it has
            a Herbrand model</strong>. If some structure satisfies the sentences, make an atom of terms true exactly when it is true of
            the elements those terms name. That Herbrand structure satisfies the sentences too, because a universal sentence
            that holds for every element holds in particular for the named ones. An ∃ can be removed first by naming its
            witness with a new function symbol (Skolemization).
          </p>
          <p>
            So to look for a model, or to show there is none, it is enough to try the ground instances: replace the variables
            by terms in every possible way. If the sentences are unsatisfiable, finitely many ground instances already
            contradict each other (that is <TextLink to="/logic/compactness">compactness</TextLink> at work), and a
            propositional check can find them. Automated theorem provers are built on this idea.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            A recursive SQL query (<code>WITH RECURSIVE</code>), a Datalog program and a Prolog database all compute least
            Herbrand models. Round-by-round evaluation is simple but redoes old work; real engines use semi-naive evaluation,
            joining only the facts that are new since the last round.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          The closed-world assumption is a choice, not a law. “No row” means “false” for a list of employees, but for an
          incomplete source (a cache, a partial import) it only means “unknown”. Say which one a query assumes.
        </Callout>
      </LessonSection>
    </>
  );
}
