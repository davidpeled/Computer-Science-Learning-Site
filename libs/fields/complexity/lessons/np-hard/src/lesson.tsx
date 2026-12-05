import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { GraphVisualizer } from "@cs/visualization";
import { ClassMapVisualizer, ProblemTable } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { COMPLETE, MAP, recordMap, recordReduction } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const REDUCTION = recordReduction();
const STORY = recordMap();

const TERMS: [string, string, string][] = [
  ["NP", "Yes answers can be checked in polynomial time", "Can be easy (sorting) or hard (SAT)"],
  ["NP-hard", "Every NP problem reduces to it", "Can be far outside NP (halting problem)"],
  ["NP-complete", "Both: in NP and NP-hard", "The hardest problems inside NP"],
];

const WAYS_OUT: [string, string][] = [
  ["Approximation", "Christofides' algorithm finds a tour at most 1.5 times the best, when prices obey the triangle inequality."],
  ["Heuristics", "2-opt and simulated annealing find very good tours fast, with no guarantee."],
  ["Exact, but clever", "Branch and bound and ILP solvers solve real instances with thousands of towns."],
  ["Special cases", "If all towns are on a line, or the graph is a tree, the problem can become easy."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A problem is <strong>NP-hard</strong> when every problem in NP reduces to it in polynomial time. It is at
            least as hard as the hardest problems in NP. Unlike NP-complete, NP-hard says nothing about being in NP: the
            problem may be much harder, or not even a yes/no question.
          </p>
          <p>
            In practice you show a problem NP-hard by reducing one known NP-complete problem to it. Reductions
            compose, so everything in NP then reduces to it through that one.
          </p>
        </Prose>
        <ProblemTable className="mt-6" head={["Term", "Means", "So"]} rows={TERMS} />
        <KeyIdea className="mt-6">
          NP-hard is a lower bound on difficulty: "at least this hard". NP-complete adds an upper bound: "and no harder
          than NP".
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch a reduction to TSP">
        <Prose>
          <p>
            The traveling salesperson problem asks for a cheap round trip through every town. To show it is NP-hard,
            translate a known NP-complete problem into it: Hamiltonian cycle, which asks for any round trip through
            every town along a graph's roads.
          </p>
        </Prose>
        <GraphVisualizer label="Hamiltonian cycle to TSP, step by step" shape={COMPLETE} timeline={REDUCTION} strip="Tour" code={{ source: SOURCE, lang: "typescript" }} />
      </LessonSection>

      <LessonSection id="map" step={3} title="Where NP-hard reaches">
        <ClassMapVisualizer label="NP-hard on the map, step by step" map={MAP} timeline={STORY} />
        <Callout kind="note" className="mt-6">
          The arrow direction is the whole point. Reducing your problem <em>to</em> SAT shows it is no harder than SAT
          (and lets you use a SAT solver). Reducing SAT <em>to</em> your problem shows yours is at least as hard.
        </Callout>
      </LessonSection>

      <LessonSection id="practice" step={4} title="Living with NP-hard problems">
        <Prose>
          <p>
            NP-hard does not mean unsolvable. It means no algorithm is known that is fast on <em>every</em> input. Real
            route planners solve TSP every day with one of these:
          </p>
        </Prose>
        <ProblemTable className="mt-6" head={["Approach", "For TSP"]} rows={WAYS_OUT} />
      </LessonSection>
    </>
  );
}
