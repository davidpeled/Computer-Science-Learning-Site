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
            Drop a stone in a pond. The ripple reaches everything 1 meter away first, then everything 2 meters away, then
            3. It never skips ahead. <strong>Breadth-first search</strong> (BFS) explores a network the same way: first the
            places one road from the start, then the places two roads away, and so on, ring by ring.
          </p>
          <p>
            To keep the order straight it uses a <strong>queue</strong>, a line where the first one in is the first one
            out. Every newly found place joins the back of the line, and the next place to explore comes from the front. It
            also remembers what it has already found, so a place reachable by two roads is only added once.
          </p>
          <p>
            Because the rings grow outward one at a time, the first time BFS reaches a place is by a route with the{" "}
            <em>fewest roads</em>. That makes it the tool for &ldquo;what is the shortest way?&rdquo; when every road
            counts the same.
          </p>
        </Prose>
        <KeyIdea className="mt-6">Explore everything close before anything far, and the first time you arrive is the shortest way.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            Seven places, each road equal. The number under a place is how many roads it is from A. Blue places are waiting
            in the queue; teal places are explored. Notice that E is found from B first, so when C reaches it later,
            the search skips it.
          </p>
        </Prose>
        <GraphVisualizer
          shape={SHAPE}
          label="Breadth-first search on a small network, step by step"
          strip="Explored, in order"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="cost" step={3} title="How fast is it?">
        <Prose>
          <p>
            Each place enters the queue once and each road is looked at a constant number of times, so the time is{" "}
            <strong>O(V + E)</strong>, where V is the number of places and E the number of roads. The queue and the seen
            record can hold every place, so the memory is <strong>O(V)</strong>. On a wide network the queue gets big: it
            holds a whole ring at once.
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
              <strong>Fewest steps.</strong> The fewest moves in a puzzle, the fewest clicks between two pages, the fewest
              hops between two routers.
            </li>
            <li>
              <strong>Social networks.</strong> &ldquo;Friends of friends&rdquo; and degrees of separation are rings
              around a person.
            </li>
            <li>
              <strong>Level by level.</strong> Printing a tree row by row, or crawling a site to a given depth.
            </li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          BFS counts roads, not costs. When roads have different costs, the fewest roads is not the cheapest route; use
          Dijkstra&rsquo;s algorithm. And mark a place as found when you <em>add</em> it to the queue, not when you take it
          out, or it can be queued many times.
        </Callout>
      </LessonSection>
    </>
  );
}
