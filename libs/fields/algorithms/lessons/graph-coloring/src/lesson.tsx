import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { ComplexityTable } from "@cs/algorithms-shared";
import { GraphVisualizer } from "@cs/visualization";
import { SOURCE } from "./source";
import { record, SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A school must schedule its exams. Two exams that share a student cannot be on the same day, and the fewer
            days the whole thing takes, the better. Draw each exam as a node and join two nodes when they clash: now the
            task is to give every node a <strong>color</strong> (a day) so that no line joins two nodes of the same
            color, using as few colors as possible.
          </p>
          <p>
            That is <strong>graph coloring</strong>. The fewest colors a graph can do with is its{" "}
            <strong>chromatic number</strong>. A triangle, three nodes that all clash, already needs three.
          </p>
          <p>
            The <strong>Welsh-Powell</strong> algorithm is greedy: sort the nodes by how many neighbors they have, most
            first, then go down the list and give each node the first color none of its neighbors has. The busiest nodes
            are the hardest to fit, so they choose while there is still room.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Give each node the first color its neighbors leave free, starting with the most crowded node. It is fast and
          usually close, but it is not guaranteed to find the fewest colors.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            Seven exams and the clashes between them. The word under a scheduled exam is its day: its color. Watch which
            neighbors block a day each time an exam is placed.
          </p>
        </Prose>
        <GraphVisualizer
          shape={SHAPE}
          label="Welsh-Powell coloring of an exam timetable, step by step"
          strip="Scheduled, in order"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="order" step={3} title="Why order matters">
        <Prose>
          <p>
            The greedy rule never changes a color once it is set, so the order decides the result. Take four nodes in a
            row, a – b – c – d. Two colors are enough (alternate them). But color a, then d, then b, then c: a and d both
            get color 1, b gets 2, and c, next to both, needs a third.
          </p>
          <p>
            Sorting by degree avoids many of these traps, but not all of them. For every graph some order gives the best
            coloring, yet finding that order is as hard as the problem itself.
          </p>
        </Prose>
        <Callout kind="note" className="mt-6">
          Deciding whether a graph can be colored with k colors is <strong>NP-complete</strong> for any k of 3 or more
          (see <em>NP-complete</em> in the Complexity section). Two colors is easy: a breadth-first search checks it in
          linear time. So in practice, programs use a fast greedy rule like this one and accept a few extra colors.
        </Callout>
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            Sorting the nodes costs O(V log V). Each node then looks at its neighbors once, so all the checks together
            touch every edge twice: <strong>O(V log V + E)</strong>, where V is the number of nodes and E the number of
            edges. Greedy coloring uses at most one more color than the largest degree in the graph.
          </p>
        </Prose>
        <ComplexityTable
          className="mt-6"
          complexity={{ time: { best: "O(V log V + E)", average: "O(V log V + E)", worst: "O(V log V + E)" }, space: "O(V)" }}
        />
      </LessonSection>

      <LessonSection id="when" step={5} title="When to use it">
        <Prose>
          <ul>
            <li>
              <strong>Timetables.</strong> Exams, meetings or jobs that share a resource and cannot run at the same time.
            </li>
            <li>
              <strong>Register allocation.</strong> A compiler colors variables that are alive at the same time with
              different CPU registers; when it runs out of colors, a variable is &ldquo;spilled&rdquo; to memory.
            </li>
            <li>
              <strong>Radio frequencies and maps.</strong> Neighboring towers get different channels; neighboring countries
              get different colors (four always suffice for a flat map).
            </li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          When you need the true minimum on a small graph, use backtracking: try colors in turn and undo when a node has
          none left. It takes exponential time in the worst case, so keep it for graphs of a few dozen nodes.
        </Callout>
      </LessonSection>
    </>
  );
}
