import { Callout, KeyIdea, LessonSection, Prose } from "@/design-system";
import { ComplexityTable } from "../../components/complexity-table";
import { GraphVisualizer } from "../../visuals/graph-visualizer";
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
            Walking a maze, you pick a corridor and keep going. At a fork you take one branch, and at a dead end you turn
            around and go back to the last fork that still has an untried branch. That is{" "}
            <strong>depth-first search</strong> (DFS): go as deep as you can, then back up.
          </p>
          <p>
            It needs to remember the way back, and the easiest place to keep it is the call stack: each call is one place
            on your path, and when a call returns you are back at the previous place. It also remembers which places it has
            seen, so a loop in the network cannot trap it.
          </p>
          <p>
            Where breadth-first search spreads out evenly, DFS dives. It reaches every place the start connects to, but
            not in order of distance, and the route it finds is not the shortest.
          </p>
        </Prose>
        <KeyIdea className="mt-6">Follow one road to the end; only when it is exhausted, back up and try the next.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            The same seven places as in breadth-first search. The number under a place is the order it was reached. Blue
            places are on the current path, teal places are finished. Compare the order with BFS: here G is reached 4th,
            and C, right next to A, only 6th.
          </p>
        </Prose>
        <GraphVisualizer
          shape={SHAPE}
          label="Depth-first search on a small network, step by step"
          strip="Reached, in order"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="cost" step={3} title="How fast is it?">
        <Prose>
          <p>
            Each place is entered once and each road is looked at a constant number of times, so the time is{" "}
            <strong>O(V + E)</strong>, the same as BFS. The memory is the depth of the path: <strong>O(V)</strong> in the
            worst case, a long chain, but often much less than BFS&rsquo;s wide queue. A very long path can overflow the
            call stack, so for huge networks use an explicit stack instead of recursion.
          </p>
        </Prose>
        <ComplexityTable
          className="mt-6"
          complexity={{ time: { best: "O(V + E)", average: "O(V + E)", worst: "O(V + E)" }, space: "O(V)" }}
        />
      </LessonSection>

      <LessonSection id="when" step={4} title="When to use it">
        <Prose>
          <ul>
            <li>
              <strong>Mazes and puzzles.</strong> Try a path to the end, and back up when it fails (backtracking).
            </li>
            <li>
              <strong>Cycles and order.</strong> Detecting a loop in dependencies, and ordering tasks so each comes after
              what it needs (topological sort).
            </li>
            <li>
              <strong>Connected parts.</strong> Counting islands in a grid, or finding every file reachable from a folder.
            </li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Do not use DFS to find the shortest route: the first path it finds can be a long detour (here A, B, D, G, E, C,
          F reaches C by the longest way). If you need fewest roads, use breadth-first search.
        </Callout>
      </LessonSection>
    </>
  );
}
