import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { ComplexityTable } from "@cs/algorithms-shared";
import { GraphVisualizer } from "@cs/visualization";
import { SOURCE } from "./source";
import { guess, record, SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            You are driving to a city due east of you. At every junction you could check every road in every direction,
            nearest first, which is what Dijkstra&rsquo;s algorithm does. Or you could do what a person does: glance at the
            compass, and favor the roads that head east. You still keep the others in mind in case the good-looking road
            turns out to be a dead end.
          </p>
          <p>
            <strong>A* search</strong> (said &ldquo;A star&rdquo;) is that instinct made exact. Each place gets a score,{" "}
            <strong>f = g + h</strong>. <strong>g</strong> is what it truly cost to get there. <strong>h</strong> is a{" "}
            <em>guess</em> of what is left, such as the straight-line distance to the goal. It always explores the place with
            the lowest f next, so places that are cheap to reach <em>and</em> point at the goal come first.
          </p>
          <p>
            With a guess of 0 everywhere, A* is exactly Dijkstra. A better guess means fewer places to explore, and as long
            as the guess is honest, the route it finds is still the cheapest.
          </p>
        </Prose>
        <KeyIdea className="mt-6">Rank each place by the cost so far plus a guess of the cost left, and the search heads for the goal.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            Seven places, the cost of each road, and the goal is G. The guess is how far each place is from G as the crow
            flies: {SHAPE.nodes.map((node) => `${node.label} ${guess(node.id)}`).join(", ")}. The number under a place is
            its f. Blue places are on the open list, waiting; teal places are expanded. Notice that B and F are found but
            never expanded, and D is never even found: their f is too high to be worth a look.
          </p>
        </Prose>
        <GraphVisualizer
          shape={SHAPE}
          label="A* search on a road map, step by step"
          strip="Expanded, in order"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="cost" step={3} title="How fast is it?">
        <Prose>
          <p>
            It depends on the guess. A perfect guess walks straight to the goal and looks only at the places on the route.
            A useless guess (0 everywhere) is Dijkstra, which in the worst case looks at every road:{" "}
            <strong>O(E log V)</strong> with a priority queue. The memory is <strong>O(V)</strong>, and that is the usual
            weak spot: the open list can grow large on a big map.
          </p>
        </Prose>
        <ComplexityTable
          className="mt-6"
          complexity={{ time: { best: "O(d)", average: "O(E log V)", worst: "O(E log V)" }, space: "O(V)" }}
        />
      </LessonSection>

      <LessonSection id="when" step={4} title="When to use it">
        <Prose>
          <ul>
            <li>
              <strong>Games.</strong> A character finding a path across a map, where each tile has a cost and the goal is
              a known position.
            </li>
            <li>
              <strong>Maps and navigation.</strong> Straight-line distance is a free, honest guess for road routing.
            </li>
            <li>
              <strong>Puzzles and planning.</strong> Any search where you can estimate how close a state is to the goal, such
              as the sliding-tile puzzle.
            </li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          The guess must never be more than the true remaining cost (&ldquo;admissible&rdquo;). An optimistic guess keeps A*
          correct; an overestimate can make it skip the cheapest route and quietly return a worse one. If you do not know the
          goal, or have no guess, use Dijkstra.
        </Callout>
      </LessonSection>
    </>
  );
}
