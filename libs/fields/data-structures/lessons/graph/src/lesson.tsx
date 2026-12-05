import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { GraphVisualizer } from "@cs/visualization";
import { SOURCE } from "./source";
import { adjacencyMatrix, record, SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();
const MATRIX = adjacencyMatrix();
const CELLS = MATRIX.length * MATRIX.length;

const COSTS: [string, string, string][] = [
  ["Memory", "O(V + E)", "O(V²)"],
  ["Are a and b linked?", "O(1) with a set, O(degree) with a list", "O(1)"],
  ["All neighbors of a", "O(degree)", "O(V)"],
  ["Add an edge", "O(1)", "O(1)"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A list has a first and a last item. A tree has a root at the top. Plenty of data has neither: people and who
            knows whom, cities and the roads between them, web pages and their links, packages and what they depend on.
            There is no top and no order, only <em>things</em> and <em>links between things</em>.
          </p>
          <p>
            That is a <strong>graph</strong>. The things are <strong>nodes</strong> (also called vertices) and the links are{" "}
            <strong>edges</strong>. An edge can go both ways, like a friendship (an <em>undirected</em> graph), or one way,
            like following someone or a page linking to another (a <em>directed</em> graph). It can also carry a number,
            like the length of a road (a <em>weighted</em> graph). A tree is just a graph with one root and no loops.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A graph is nodes and the edges between them. Store it as one list of neighbors per node.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it being built">
        <Prose>
          <p>
            The usual way to store a graph is an <strong>adjacency list</strong>: a map from each node to the set of its
            neighbors. Watch six friends get linked, one friendship at a time. The letters under each node are its list. Then
            ask the graph two questions: who are someone&rsquo;s friends, and are two people linked?
          </p>
        </Prose>
        <GraphVisualizer
          shape={SHAPE}
          label="Building a graph's adjacency list edge by edge, then querying it, step by step"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="matrix" step={3} title="The other way: a matrix">
        <Prose>
          <p>
            An <strong>adjacency matrix</strong> is a grid with one row and one column per node, and a 1 where two nodes are
            linked. Here is the same graph. For an undirected graph it is a mirror image across the diagonal.
          </p>
        </Prose>
        <div className="mt-6 overflow-x-auto">
          <table className="tabular rounded-panel bg-surface text-center text-sm shadow-sm">
            <caption className="sr-only">Adjacency matrix of the six friends</caption>
            <thead>
              <tr>
                <td className="px-3 py-2" />
                {SHAPE.nodes.map((node) => (
                  <th key={node.id} scope="col" className="px-3 py-2 font-semibold text-ink-soft">
                    {node.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MATRIX.map((row, r) => (
                <tr key={SHAPE.nodes[r]!.id} className="border-t border-line">
                  <th scope="row" className="px-3 py-2 font-semibold text-ink-soft">
                    {SHAPE.nodes[r]!.label}
                  </th>
                  {row.map((cell, c) => (
                    <td key={SHAPE.nodes[c]!.id} className={cell ? "px-3 py-2 font-semibold text-ink" : "px-3 py-2 text-ink-muted"}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            Checking one pair is a single lookup, which is the matrix&rsquo;s strength. But it holds {CELLS} cells for{" "}
            {SHAPE.edges.length} friendships, and that gap grows fast: a million users would need a trillion cells, nearly all
            zero, while the lists only grow with the number of friendships. Most real graphs are <em>sparse</em> like that, so
            lists are the default. A matrix pays off when the graph is small or nearly every pair is linked.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            V is the number of nodes, E the number of edges, and a node&rsquo;s <strong>degree</strong> is how many neighbors
            it has.
          </p>
        </Prose>
        <div className="mt-6 max-w-2xl overflow-hidden rounded-panel bg-surface shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-ink-soft">
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Operation
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Adjacency list
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Matrix
                </th>
              </tr>
            </thead>
            <tbody>
              {COSTS.map(([operation, list, matrix]) => (
                <tr key={operation} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-2.5 text-left font-medium text-ink-soft">
                    {operation}
                  </th>
                  <td className="px-4 py-2.5 font-mono text-ink">{list}</td>
                  <td className="px-4 py-2.5 font-mono text-ink">{matrix}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LessonSection>

      <LessonSection id="when" step={5} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>Social networks.</strong> People and who follows or knows whom. &ldquo;People you may know&rdquo; is
              friends of friends: a search two steps out.
            </li>
            <li>
              <strong>Maps and routing.</strong> Junctions and roads, with the length as the edge&rsquo;s weight. Finding the
              cheapest route is Dijkstra&rsquo;s algorithm or A*.
            </li>
            <li>
              <strong>Dependencies.</strong> Packages, build steps or spreadsheet cells, where an edge means &ldquo;needs this
              first&rdquo;. A directed graph with no loops can be put in an order that respects every edge.
            </li>
            <li>
              <strong>The web.</strong> Pages and links, which is the graph search engines crawl.
            </li>
          </ul>
          <p>
            Storing the graph is half the story. The other half is walking it: breadth-first search, depth-first search and
            the shortest-path algorithms in the Algorithms section all start from an adjacency list like this one.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          A graph can have loops, so any code that walks it must remember where it has been. Without a set of visited nodes,
          a walk around A, B and C would go round forever.
        </Callout>
      </LessonSection>
    </>
  );
}
