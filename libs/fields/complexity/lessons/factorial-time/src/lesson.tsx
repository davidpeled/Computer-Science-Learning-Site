import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { CLASS_CURVES, GrowthTable, GrowthVisualizer } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { CHART, record } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Shuffle a deck of 52 cards well and you are almost certainly holding an order no deck has ever been in. There
            are 52 × 51 × 50 × … × 1 orders, a number with 68 digits.
          </p>
          <p>
            That product is called n factorial, written n!. Code that tries every order of its n items does n! units of
            work: O(n!). It grows faster than exponential time, because each new item multiplies the work by n, not by 2.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Trying every ordering is O(n!). It is the slowest class you will meet in practice, and it is only usable for a
          handful of items.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it grow">
        <Prose>
          <p>
            A delivery driver has to visit every stop once and wants the shortest drive. <code>shortest</code> builds
            every route by picking a first stop, then any stop not yet on the route, and so on, and measures each complete
            route. Each grid cell is one route, named by its stops in order.
          </p>
        </Prose>
        <GrowthVisualizer
          label="Counting the routes shortest measures"
          chart={CHART}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="numbers" step={3} title="In numbers">
        <GrowthTable
          rows={[CLASS_CURVES.quadratic, CLASS_CURVES.exponential, CLASS_CURVES.factorial]}
          sizes={[5, 10, 15, 20]}
          highlight="factorial"
        />
        <Callout kind="note" className="mt-6">
          At a billion routes per second, 13 stops take about 6 seconds, 15 stops about 22 minutes and 20 stops about 77
          years.
        </Callout>
      </LessonSection>

      <LessonSection id="where" step={4} title="Where you meet it">
        <Prose>
          <ul>
            <li>Brute-force route planning, the traveling salesman problem.</li>
            <li>Trying every order of tasks, matches or seats to find the best schedule.</li>
            <li>Generating all permutations, for example to test a function on every ordering of its input.</li>
          </ul>
          <p>
            Ways out: dynamic programming solves the route problem in O(n² × 2ⁿ), still exponential but usable up to
            about 25 stops; branch and bound skips routes that are already too long; and heuristics such as "always drive
            to the nearest unvisited stop" give a good route in O(n²) without promising the best one.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          If code loops over the remaining items and recurses inside the loop, with one item fewer each time, count the
          calls: n × (n − 1) × … is factorial.
        </Callout>
      </LessonSection>
    </>
  );
}
