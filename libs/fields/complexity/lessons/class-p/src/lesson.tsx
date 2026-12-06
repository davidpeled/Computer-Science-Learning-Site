import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { GraphVisualizer } from "@cs/visualization";
import { ClassMapVisualizer, ProblemTable } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { GRID, MAP, recordMap, recordRun } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const RUN = recordRun();
const STORY = recordMap();

const PITFALLS: [string, string, string][] = [
  ["Knapsack, by dynamic programming", "O(n · W) for capacity W", "Not polynomial: W is written in about log W digits, so the table grows exponentially with the input's length."],
  ["Primality, by trial division", "O(√N) divisions", "Not polynomial: √N = 2^(d/2) for a d-bit number. The AKS test (2002) is polynomial in d, so PRIMES is in P."],
  ["Shortest path, by Dijkstra", "O(E log V)", "Polynomial in the size of the graph: in P."],
  ["Sorting, by merge sort", "O(n log n)", "Below n², so polynomial: in P (as a yes/no question such as 'is k among the 10 smallest?')."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            P is the class of yes/no problems that some program answers in polynomial time: at most c · n^k steps on an
            input of length n, for constants c and k that do not depend on the input. Searching a list, sorting it,
            finding shortest paths, multiplying matrices: almost every algorithm in an introductory course puts its
            problem in P.
          </p>
          <p>
            Theory treats P as "efficiently solvable" because the class is robust. Change the machine, the language or
            the encoding of the input, and a polynomial stays a polynomial. Compose two polynomial-time steps and the
            result is still polynomial.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A problem is in P when some program answers every instance in polynomial time. It is a promise about the best
          program, not about the one you happen to have.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch a problem in P">
        <Prose>
          <p>
            Can these rooms be painted in two colors so that no door joins two rooms of the same color? Trying all 2⁶
            paintings would work, but a breadth-first search decides it while visiting each room and each door a constant
            number of times: give the first room a color, and every neighbor is forced to take the other one.
          </p>
        </Prose>
        <GraphVisualizer label="2-coloring in polynomial time, step by step" shape={GRID} timeline={RUN} strip="Done" code={{ source: SOURCE, lang: "typescript" }} />
        <Callout kind="note" className="mt-6">
          The trick is that a choice of color is never really a choice: the first room's color forces all the others.
          With three colors that stops being true, and 3-coloring is NP-complete. One more color moves the problem from
          the easiest class to among the hardest.
        </Callout>
      </LessonSection>

      <LessonSection id="map" step={3} title="Where P sits">
        <ClassMapVisualizer label="P on the map, step by step" map={MAP} timeline={STORY} />
      </LessonSection>

      <LessonSection id="pitfalls" step={4} title="Polynomial in what?">
        <Prose>
          <p>
            "Polynomial" is measured against the <em>length</em> of the input, the number of bits it takes to write it
            down. That catches algorithms that look polynomial because they are fast in the <em>value</em> of a number.
          </p>
        </Prose>
        <ProblemTable className="mt-6" head={["Algorithm", "Running time", "Polynomial in the input's length?"]} rows={PITFALLS} />
        <Callout kind="tip" className="mt-6">
          An algorithm like the knapsack table, polynomial in the numbers' values but not in their lengths, is called
          pseudo-polynomial. It is often good enough in practice: with capacities in the thousands, the table is small.
        </Callout>
      </LessonSection>
    </>
  );
}
