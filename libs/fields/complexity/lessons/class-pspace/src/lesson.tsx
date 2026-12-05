import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { GraphVisualizer } from "@cs/visualization";
import { ClassMapVisualizer, ProblemTable } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { MAP, TREE, recordEvaluation, recordMap } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const EVALUATION = recordEvaluation();
const STORY = recordMap();

const EXAMPLES: [string, string][] = [
  ["QBF (true quantified Boolean formulas)", "The defining PSPACE-complete problem."],
  ["Generalized geography, Hex, Reversi on n × n", "Two-player games that end within polynomially many moves."],
  ["Sokoban, Rush Hour (generalized)", "One-player puzzles whose solutions can be exponentially long."],
  ["Equivalence of two regular expressions", "Do they match the same strings? PSPACE-complete."],
  ["Model checking (LTL)", "Does every run of this system satisfy this property?"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            PSPACE is the class of problems a program answers with a polynomial amount of memory, n^k cells, with no
            limit on time. Memory goes further than time because it can be reused: a search can explore an exponential
            tree while keeping only the branch it is on.
          </p>
          <p>
            The defining problem is QBF: a formula with "for all" and "there exists" in front, such as ∀x ∃y ∀z: … .
            It reads like a game. The ∃ player picks values hoping to make the formula true, the ∀ player picks values
            hoping to make it false, and the question is who has a winning strategy.
          </p>
        </Prose>
        <KeyIdea className="mt-6">PSPACE: exponential time is allowed, but memory must stay polynomial. Depth-first search over a game tree is the typical shape.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch a formula get evaluated">
        <GraphVisualizer label="Evaluating a quantified formula, step by step" shape={TREE} timeline={EVALUATION} strip="In memory" code={{ source: SOURCE, lang: "typescript" }} />
        <Callout kind="note" className="mt-6">
          With n variables the tree has 2ⁿ leaves, so this takes exponential time. Memory is the recursion stack: n
          frames, each holding at most n values, O(n²) in all. That is what puts QBF in PSPACE.
        </Callout>
      </LessonSection>

      <LessonSection id="examples" step={3} title="Problems in PSPACE">
        <ProblemTable head={["Problem", "Why it is here"]} rows={EXAMPLES} />
        <Prose className="mt-6">
          <p>
            Guessing does not help here: by Savitch's theorem, a guessing program with polynomial memory can be
            simulated with the square of that memory, still polynomial. So NPSPACE = PSPACE, a sharp contrast with the
            open question of NP vs P.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="map" step={4} title="Where PSPACE sits">
        <ClassMapVisualizer label="PSPACE on the map, step by step" map={MAP} timeline={STORY} />
      </LessonSection>
    </>
  );
}
