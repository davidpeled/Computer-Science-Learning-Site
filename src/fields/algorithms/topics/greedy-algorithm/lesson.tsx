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
            A cashier owes you 63 cents in change. Without thinking, they hand over the biggest coin that fits (a 50), then
            the biggest that still fits (a 10), and so on. They never undo a choice and never plan ahead. That habit is a{" "}
            <strong>greedy algorithm</strong>: at every step, take the choice that looks best right now, and keep it.
          </p>
          <p>
            It is fast and simple, but it is only correct when the problem has the right shape. With coins of 1, 3 and 4,
            making 6 greedily gives 4 + 1 + 1 (three coins), while 3 + 3 (two coins) is better. A greedy algorithm earns its
            place when you can <em>prove</em> that the best choice now can never be beaten by a later one.
          </p>
          <p>
            Finding the cheapest route is such a problem. <strong>Dijkstra&rsquo;s algorithm</strong> keeps asking one
            question: which place that I have reached is the closest to the start? That place is final, because every other
            route to it would have to pass through somewhere farther away first.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Make the best choice you can see, and when you can show it is never wrong, you never have to go back.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            The map has six places and the cost of each road. We want the cheapest route from A to everywhere. The number
            under each node is the best cost found so far; a teal node is final. Watch what happens at D: the first route
            found is not the cheapest.
          </p>
        </Prose>
        <GraphVisualizer
          shape={SHAPE}
          label="Dijkstra's algorithm on a road map, step by step"
          strip="Final, in order"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="cost" step={3} title="How fast is it?">
        <Prose>
          <p>
            Each round finishes one node and looks at its roads. Finding the closest unfinished node by scanning every node
            costs O(V) per round, so the simple version is <strong>O(V²)</strong>. Keeping the reached nodes in a priority
            queue (a heap) makes picking the closest cheap, for <strong>O((V + E) log V)</strong>, where V is the number of
            places and E the number of roads.
          </p>
        </Prose>
        <ComplexityTable
          className="mt-6"
          complexity={{ time: { best: "O((V + E) log V)", average: "O((V + E) log V)", worst: "O((V + E) log V)" }, space: "O(V)" }}
        />
      </LessonSection>

      <LessonSection id="when" step={4} title="When to use it">
        <Prose>
          <ul>
            <li>
              <strong>Maps and navigation.</strong> Routing apps search for the cheapest route over roads weighted by time
              or distance.
            </li>
            <li>
              <strong>Network routing.</strong> Link-state protocols such as OSPF run Dijkstra to pick the cheapest path for
              packets.
            </li>
            <li>
              <strong>Other greedy problems.</strong> Scheduling the most meetings in one room, compressing text with
              Huffman codes, and picking the cheapest links that connect a network (Prim and Kruskal) all take the best
              choice now and keep it.
            </li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Dijkstra needs every road cost to be zero or more. A negative cost breaks the proof that a finished node is final,
          so use Bellman-Ford there. And before trusting any greedy rule, try it on a small case like the 1, 3, 4 coins.
        </Callout>
      </LessonSection>
    </>
  );
}
