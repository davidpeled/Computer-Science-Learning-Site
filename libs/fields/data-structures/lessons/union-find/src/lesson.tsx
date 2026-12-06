import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer, GraphVisualizer } from "@cs/visualization";
import { KRUSKAL_SOURCE, SOURCE } from "./source";
import { NETWORK, recordForest, recordKruskal } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const FOREST = recordForest();
const KRUSKAL = recordKruskal();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Think of a school where every club has a captain. To check whether two students are in the same club, ask
            each of them "who is your captain?" and compare the answers. When two clubs merge, one captain simply agrees
            to report to the other. Nobody has to tell every member.
          </p>
          <p>
            <strong>Union-find</strong> (also called a <strong>disjoint set</strong>) does this with items. Each group is a
            small tree, and every item keeps one pointer to its <strong>parent</strong>. The item at the top, the{" "}
            <strong>root</strong>, names the group. It has two operations:
          </p>
          <ul>
            <li>
              <strong>find(x)</strong> follows the pointers up from x and returns the root: "which group is x in?"
            </li>
            <li>
              <strong>union(a, b)</strong> finds both roots and, if they differ, points one root at the other: "merge these
              two groups".
            </li>
          </ul>
        </Prose>
        <KeyIdea className="mt-6">Two items are in the same group exactly when find gives the same root for both.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch groups merge">
        <Prose>
          <p>
            Six items start alone, then a few <code>union</code> calls merge them into one group. Arrows are parent
            pointers. Watch two tricks keep the trees flat: the smaller group always goes under the bigger root, and{" "}
            <code>find</code> repoints every item it walks past straight at the root.
          </p>
        </Prose>
        <DiagramVisualizer
          label="Union-find: union, find and path compression, step by step"
          timeline={FOREST}
          code={{ source: SOURCE, lang: "typescript", label: "union-find.ts" }}
        />
      </LessonSection>

      <LessonSection id="kruskal" step={3} title="Use it: the cheapest network">
        <Prose>
          <p>
            Six towns need a cable network, and each road has a cost to lay cable along. Which roads connect every town
            for the least money? <strong>Kruskal's algorithm</strong> tries the roads from cheapest to most expensive and
            takes a road unless its two towns are already connected. The result is a{" "}
            <strong>minimum spanning tree</strong>.
          </p>
          <p>
            "Are these two towns already connected?" is exactly the question union-find answers. Each badge shows the
            town's group, the root <code>find</code> returns.
          </p>
        </Prose>
        <GraphVisualizer
          label="Kruskal's algorithm with union-find, step by step"
          shape={NETWORK}
          timeline={KRUSKAL}
          strip="Connected, in order"
          code={{ source: KRUSKAL_SOURCE, lang: "typescript", label: "kruskal.ts" }}
        />
        <Callout kind="note" className="mt-6">
          Without union-find, each road would need a search of the network so far to see whether its towns are already
          joined. With it, that check is two calls to <code>find</code>.
        </Callout>
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            With both tricks, a run of <em>m</em> operations on <em>n</em> items costs <strong>O(m α(n))</strong>, where α
            is the inverse Ackermann function. α grows so slowly that it is below 5 for any number of items that fits in
            the universe, so each call is effectively constant time.
          </p>
          <p>
            Each trick matters. Without union by size, merging in an unlucky order can build a long chain, and find
            becomes O(n). Path compression alone, or union by size alone, already gives O(log n) per call.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Union-find only merges. It cannot split a group again or list a group's members cheaply. If you need those, keep
          a separate list per group or use a different structure.
        </Callout>
      </LessonSection>

      <LessonSection id="when" step={5} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>Minimum spanning trees.</strong> Kruskal's algorithm, for networks, wiring and clustering.
            </li>
            <li>
              <strong>Connected components.</strong> Islands in a grid, friend circles, accounts that share an email.
            </li>
            <li>
              <strong>Cycle checks.</strong> Adding an edge whose ends are already connected makes a loop.
            </li>
            <li>
              <strong>Equivalence.</strong> Type inference unifying type variables, and merging duplicate records.
            </li>
          </ul>
        </Prose>
      </LessonSection>
    </>
  );
}
