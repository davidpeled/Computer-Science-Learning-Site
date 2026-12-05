import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { ArrayVisualizer, ComplexityTable } from "@cs/algorithms-shared";
import { SOURCE } from "./source";
import { bruteForce, CAPACITY, greedyPick, ITEMS, record } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();
const GREEDY = greedyPick();
const BEST = bruteForce();
const names = (items: readonly { name: string }[]) => items.map((item) => item.name).join(" and ");

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Ask someone what 1 + 1 + 1 + 1 + 1 is and they count to 5. Add another &ldquo;+ 1&rdquo; and they say 6 at once.
            They did not count again: they remembered the answer to the smaller question and built on it. That is{" "}
            <strong>dynamic programming</strong>: break a problem into smaller versions of itself, solve each small one{" "}
            <em>once</em>, write the answer down, and build bigger answers from the ones you already have.
          </p>
          <p>
            It works when two things are true. The best answer to the big problem is made of best answers to smaller ones,
            and the same smaller problems come up again and again. Plain recursion would solve them over and over; a table
            solves each one a single time.
          </p>
        </Prose>
        <KeyIdea className="mt-6">Solve every small version once, keep the answers in a table, and build the big answer from them.</KeyIdea>
      </LessonSection>

      <LessonSection id="problem" step={2} title="The problem, and why greedy fails">
        <Prose>
          <p>
            A thief has a bag that holds {CAPACITY} kilos and four items to choose from. Each item can be taken once or left
            behind, so this is called the <strong>0/1 knapsack</strong> problem:
          </p>
        </Prose>
        <div className="mt-6 max-w-md overflow-hidden rounded-panel bg-surface shadow-sm">
          <table className="tabular w-full text-sm">
            <thead>
              <tr className="border-b border-line text-left text-ink-soft">
                <th scope="col" className="px-4 py-2.5 font-medium">Item</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">Weight</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">Value</th>
                <th scope="col" className="px-4 py-2.5 text-right font-medium">Value per kilo</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item.name} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-2.5 text-left font-semibold text-ink">{item.name}</th>
                  <td className="px-4 py-2.5 text-right text-ink">{item.weight}</td>
                  <td className="px-4 py-2.5 text-right text-ink">{item.value}</td>
                  <td className="px-4 py-2.5 text-right text-ink-soft">{(item.value / item.weight).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Prose className="mt-6">
          <p>
            The greedy move is to grab the best value per kilo first. That takes {names(GREEDY.picked)}, for a value of{" "}
            {GREEDY.value}, and then nothing else fits. But {names(BEST.picked)} together weigh exactly {CAPACITY} and are worth{" "}
            {BEST.value}. Taking D looked best at the moment, and it left a gap nothing could fill well. Greedy never goes
            back, so it never finds out.
          </p>
          <p>
            Trying every combination would find it: with {ITEMS.length} items there are {BEST.subsets} subsets. With 50 items
            there are over a quadrillion. Dynamic programming gets the right answer without trying them all.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it work">
        <Prose>
          <p>
            The trick is to answer a bigger set of questions: what is the best value for a bag of size 0, 1, 2, and so on up
            to {CAPACITY}? Each bar is one of those answers. Items are added one at a time, and for each bag the choice is
            only ever between two answers we already have: leave the item out (the bar stays), or put it in and add its value
            to the best for the space that is left (the blue bar). Coral means a bag just got better.
          </p>
        </Prose>
        <ArrayVisualizer label="The 0/1 knapsack solved with dynamic programming, step by step" timeline={TIMELINE} code={{ source: SOURCE, lang: "typescript" }} />
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            Each item visits each bag size once, so the work is <strong>n × W</strong> for n items and a capacity of W, and the
            table is one row of W + 1 numbers. Compared with 2ⁿ subsets that is a huge saving. It is not free, though: the
            work grows with the <em>number</em> W, not with how many digits it has, so a capacity of a billion makes the table
            a billion long. For weights like that, other techniques are needed.
          </p>
        </Prose>
        <ComplexityTable className="mt-6" complexity={{ time: { best: "O(n × W)", average: "O(n × W)", worst: "O(n × W)" }, space: "O(W)" }} />
      </LessonSection>

      <LessonSection id="when" step={5} title="When to use it">
        <Prose>
          <p>Reach for dynamic programming when choices interact, so the best move now depends on what comes later:</p>
          <ul>
            <li>
              <strong>Budgets and packing.</strong> Picking features, ads or cargo under a limit, as here.
            </li>
            <li>
              <strong>Comparing text.</strong> <code>diff</code>, spell-check suggestions and DNA alignment use edit distance
              and longest common subsequence, both tables of smaller answers.
            </li>
            <li>
              <strong>Making change with any coins.</strong> With coins of 1, 3 and 4, greedy makes 6 with three coins;
              dynamic programming finds 3 + 3.
            </li>
            <li>
              <strong>Routes with conditions.</strong> Shortest paths with a limit on the number of stops, or in a graph
              with negative costs (Bellman-Ford).
            </li>
          </ul>
          <p>
            When you can prove the best choice now is never wrong, as Dijkstra&rsquo;s algorithm can, greedy is simpler and
            faster. Dynamic programming is for when you cannot.
          </p>
        </Prose>
        <Callout kind="warn" className="mt-6">
          The inner loop runs from the largest bag <em>down</em>. Running it upward would let an item read a bar it has
          already improved, and pack the same item twice. That would solve a different problem, where every item can be
          taken as many times as you like.
        </Callout>
      </LessonSection>
    </>
  );
}
