import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { GraphVisualizer } from "@cs/visualization";
import { ClassMapVisualizer, ProblemTable } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { FORMULA, GRAPH, MAP, recordMap, recordReduction } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const REDUCTION = recordReduction();
const STORY = recordMap();

const RECIPE: [string, string][] = [
  ["1. Show it is in NP", "Write a polynomial-time checker for a certificate. Without this step the problem is only NP-hard."],
  ["2. Pick a known NP-complete problem", "SAT, 3-SAT, 3-coloring, Clique, Hamiltonian cycle, Subset sum… pick the one that looks most like yours."],
  ["3. Translate it into yours", "A polynomial-time function from its instances to yours. The direction matters: from the known hard problem to the new one."],
  ["4. Prove the translation is faithful", "Yes maps to yes and no maps to no, in both directions."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A <strong>reduction</strong> from problem A to problem B is a fast translation: a polynomial-time function
            that turns any question about A into a question about B with the same answer. If you can solve B fast, you
            can solve A fast too: translate, then solve. So B is at least as hard as A.
          </p>
          <p>
            A problem is <strong>NP-complete</strong> when it is in NP and every problem in NP reduces to it. These are
            the hardest problems in NP. The first one, SAT, was found in 1971 (the Cook–Levin theorem); since then, a
            new problem is shown NP-complete by reducing a known one to it.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          NP-complete = in NP, and at least as hard as everything in NP. A fast algorithm for any one of them would be a
          fast algorithm for all of them.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch a formula become a graph">
        <Prose>
          <p>
            Here is SAT reduced to Clique. The formula is {FORMULA}. The translation makes one node per literal and
            joins every two that could be true together. A clique with one node from each clause is then exactly a way to
            make every clause true.
          </p>
        </Prose>
        <GraphVisualizer label="SAT to Clique, step by step" shape={GRAPH} timeline={REDUCTION} strip="Clique" code={{ source: SOURCE, lang: "typescript" }} />
        <Callout kind="note" className="mt-6">
          The reduction never solves anything. It only builds the graph, in polynomial time. All the hardness of the
          formula is now hidden in the graph, which is why a fast Clique solver would be a fast SAT solver.
        </Callout>
      </LessonSection>

      <LessonSection id="map" step={3} title="One family">
        <ClassMapVisualizer label="NP-complete problems on the map, step by step" map={MAP} timeline={STORY} />
      </LessonSection>

      <LessonSection id="recipe" step={4} title="Proving a problem NP-complete">
        <ProblemTable head={["Step", "What it takes"]} rows={RECIPE} />
        <Callout kind="tip" className="mt-6" title="Why this matters in practice">
          When a feature boils down to an NP-complete problem (timetables, packing, routing with constraints), stop
          looking for a clever exact algorithm that is fast on every input. Use a heuristic, an approximation, a SAT or
          ILP solver, or limit the input size. Real inputs are often much easier than the worst case.
        </Callout>
      </LessonSection>
    </>
  );
}
