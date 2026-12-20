import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TreeVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/logic-shared";
import { DEPTH, sigma } from "./lesson-data";
import { GROW_SOURCE } from "./source";
import { recordGrow, search, searchTree } from "./timeline";

const SIGMA = "{ p1 ∨ p2 } together with pn ↔ ¬p(n+1) for every n: at least one of the first two is true, and neighbours always differ";
/** Recorded once when the lesson module loads, not on every render. */
const GROW = recordGrow(sigma(DEPTH), DEPTH, SIGMA);
const SHAPE = searchTree(search(sigma(DEPTH), DEPTH));

const USES: [string, string][] = [
  ["Infinite graphs", "An infinite graph can be colored with k colors if every finite part of it can: one variable per vertex and color, finitely many conditions for each edge."],
  ["Infinite puzzles and schedules", "Tilings of the whole plane, timetables that run forever: a solution exists if every finite piece has one."],
  ["Predicate logic", "The same theorem holds there, and gives strange models: a theory with arbitrarily large finite models also has an infinite one."],
  ["Limits of first-order logic", "No first-order sentence says “the domain is finite”, and no formula defines “connected” in every graph. See the definability lesson."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A set of formulas is <strong>satisfiable</strong> when one assignment makes all of them true at once. For a finite
            set, a truth table answers the question. But a set can be infinite: one constraint for every moment of a schedule
            that runs forever, or for every vertex of an infinite graph. Then no table is big enough.
          </p>
          <p>
            The <strong>compactness theorem</strong> says that infinity adds no new obstacles: if every <em>finite</em> subset of Σ
            is satisfiable, then Σ itself is. Turned around: if Σ is unsatisfiable, a finite part of it already is, so the
            contradiction is always somewhere you can point at.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Satisfiable in every finite piece means satisfiable as a whole. An impossible set of formulas is impossible because of
          finitely many of them.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="tree" step={2} title="Watch it work">
        <Prose className="mb-6">
          <p>
            Here Σ is {SIGMA}. The search assigns p1, then p2, then p3, and keeps only the branches no formula has ruled out:
          </p>
        </Prose>
        <TreeVisualizer
          label="Searching an infinite set of formulas for an assignment, step by step"
          shape={SHAPE}
          timeline={GROW}
          strip="Alive"
          code={{ source: GROW_SOURCE, lang: "typescript", label: "grow.ts" }}
        />
        <Callout kind="note" className="mt-6">
          König's lemma is the heart of the proof: a tree in which every node has finitely many children, and that has nodes at
          every depth, has an infinite branch. Each level of the search tree is a finite subset of Σ being satisfied, so if every
          finite subset is satisfiable, the tree goes on forever, and its infinite branch is the assignment we wanted. This
          version assumes the variables can be listed p1, p2, …; for uncountably many, the proof uses Zorn's lemma instead.
        </Callout>
      </LessonSection>

      <LessonSection id="from-completeness" step={3} title="Compactness from completeness">
        <Prose>
          <p>
            There is a second proof, through the calculus. A proof is finite, so it uses only finitely many hypotheses. If Σ is
            unsatisfiable, then Σ ⊨ ⊥ (the contradiction follows, since no row makes Σ true), so by strong{" "}
            <TextLink to="/logic/soundness-and-completeness">completeness</TextLink> Σ ⊢ ⊥. That proof uses a finite part Σ₀ of
            Σ, and by soundness Σ₀ ⊨ ⊥: the finite part Σ₀ is unsatisfiable. In words: whatever an infinite set of hypotheses
            proves, a finite part of it proves.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="uses" step={4} title="What it is good for">
        <FactTable head={["Where", "What compactness gives"]} rows={USES} />
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            Compactness is a statement about existence. It says an assignment exists, but the search above only finds it because
            the formulas are simple; in general, deciding whether an infinite set (given by a program) is satisfiable can be
            undecidable. What it does give a programmer is a certificate: when constraints that go on forever conflict, a finite
            set of them already conflicts, and a solver can report that finite core.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          SAT and SMT solvers report an “unsatisfiable core”, a small subset of the constraints that already conflict. It is the
          finite version of the same idea: the reason a set of constraints fails is usually a few of them, not all.
        </Callout>
      </LessonSection>
    </>
  );
}
