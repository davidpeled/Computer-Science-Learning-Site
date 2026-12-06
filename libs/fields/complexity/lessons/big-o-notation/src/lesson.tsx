import { Callout, CodeBlock, Figure, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { ALL_CLASSES, GrowthTable, GrowthViewStatic, GrowthVisualizer, ProblemTable, growthFrame } from "@cs/complexity-shared";
import { BIG_O_CHART, LADDER_CHART, LITTLE_O_CHART, recordBigO, recordLittleO } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const BIG_O = recordBigO();
const LITTLE_O = recordLittleO();
const LADDER = growthFrame();

const COUNTING = `function average(scores: number[]): number {
  let total = 0;                 // 1 step
  for (const score of scores) {  // n rounds...
    total += score;              // ...of 1 step each
  }
  return total / scores.length;  // 1 step
}                                // about n + 2 steps: O(n)`;

/** Each growth rate, the code shape that usually causes it, and an example. */
const SHAPES: [string, string, string][] = [
  ["O(1)", "No loop over the input, or a loop with a fixed bound", "Read an array slot, push onto a stack, look up a hash map"],
  ["O(log n)", "Halve (or divide) what is left each round", "Binary search, walking down a balanced tree"],
  ["O(n)", "One loop over the input", "Sum a list, find the maximum, one pass of a scan"],
  ["O(n log n)", "Split in halves, do linear work per level", "Merge sort, heap sort, sorting in general"],
  ["O(n²)", "Two nested loops over the input", "Compare every pair, bubble sort, a naive duplicate check"],
  ["O(2ⁿ)", "Two recursive calls per item, no caching", "Try every subset, naive recursive Fibonacci"],
  ["O(n!)", "Try every order", "Every permutation, brute-force traveling salesperson"],
];

/** Memory follows the same scale, counting the extra cells the code allocates. */
const MEMORY: [string, string, string][] = [
  ["O(1)", "A fixed number of variables", "Running total, two pointers, in-place reversal"],
  ["O(log n)", "Recursion that halves", "Call stack of binary search or of a balanced quicksort"],
  ["O(n)", "A copy, a set or a stack as big as the input", "A visited set, memoizing one value per item, merge sort's buffer"],
  ["O(n²)", "A table indexed by two positions", "Adjacency matrix, the table of edit distance"],
];

/** The five notations, from the strictest upper bound to the strictest lower bound. */
const NOTATIONS: [string, string, string][] = [
  ["f = o(g)", "strictly slower", "f / g shrinks to 0. For every c > 0, f ≤ c·g from some n on."],
  ["f = O(g)", "at most as fast", "For some c > 0, f ≤ c·g from some n on. An upper bound."],
  ["f = Θ(g)", "exactly as fast", "Both O(g) and Ω(g): g is the tight growth rate, up to constants."],
  ["f = Ω(g)", "at least as fast", "For some c > 0, f ≥ c·g from some n on. A lower bound."],
  ["f = ω(g)", "strictly faster", "f / g grows without limit. For every c, f ≥ c·g from some n on."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="Why not use a stopwatch?">
        <Prose>
          <p>
            Time a function on your laptop and you learn how long it took on your laptop, with that input, today. A
            faster machine, another language or a warm cache changes the number. What does not change is how the work{" "}
            <em>grows</em> when the input grows: does double the data mean double the time, four times the time, or one
            extra step?
          </p>
          <p>
            So instead of seconds, count steps, as a function of the input size n. Each simple operation (an assignment,
            a comparison, an addition) counts as one step:
          </p>
        </Prose>
        <CodeBlock className="mt-6" code={COUNTING} lang="typescript" />
        <Prose className="mt-6">
          <p>
            Exact counts get messy fast, and the details depend on the language. Complexity keeps only the part that
            matters for large n: how the count grows. <code>average</code> is "order n", written O(n).
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Complexity describes how cost grows with the input, ignoring constant factors and small inputs. It tells you
          what happens when the data gets big.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="big-o" step={2} title="Big O: an upper bound">
        <Prose>
          <p>
            Saying code is O(g(n)) means: from some input size on, its cost is at most a constant times g(n). In symbols,
            f(n) is O(g(n)) when there are constants c &gt; 0 and n₀ such that f(n) ≤ c·g(n) for every n ≥ n₀. The
            constant c is why the 3 in 3n does not matter; n₀ is why small inputs do not matter.
          </p>
          <p>
            Here is code that takes 3n + 8 steps, its measured runs as dots, and the curves that do or do not bound it.
          </p>
        </Prose>
        <GrowthVisualizer label="Big O, step by step" chart={BIG_O_CHART} timeline={BIG_O} />
        <Callout kind="tip" className="mt-6" title="Rules of thumb">
          Drop constant factors (5n is O(n)). Keep only the fastest-growing term (n² + 100n + 7 is O(n²)). Steps one
          after another add up, so the biggest wins (O(n) then O(n²) is O(n²)). A loop multiplies: n rounds of O(log n)
          work is O(n log n).
        </Callout>
      </LessonSection>

      <LessonSection id="little-o" step={3} title="Little o: strictly slower">
        <Prose>
          <p>
            Big O is "at most", so it allows a tie: 2n is O(n). Little o rules the tie out. f(n) is o(g(n)) when f grows
            strictly slower than g: for <em>every</em> constant c &gt; 0, however small, f(n) ≤ c·g(n) from some n₀ on.
            Shrinking c only pushes n₀ further out. Equivalently, f(n) / g(n) tends to 0.
          </p>
        </Prose>
        <GrowthVisualizer label="Little o, step by step" chart={LITTLE_O_CHART} timeline={LITTLE_O} />
        <Callout kind="note" className="mt-6">
          Little o shows up in proofs and in statements such as "this algorithm uses o(n) extra memory", meaning less than
          any fixed fraction of the input. In everyday code reviews you will mostly hear Big O.
        </Callout>
      </LessonSection>

      <LessonSection id="family" step={4} title="The whole family">
        <Prose>
          <p>
            Big O and little o have three relatives. Read them as comparisons between growth rates, like ≤, &lt;, =, ≥
            and &gt; between numbers.
          </p>
        </Prose>
        <div className="mt-6 overflow-x-auto rounded-panel bg-surface shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="px-4 py-2.5 text-left font-medium text-ink-soft">
                  Notation
                </th>
                <th scope="col" className="px-4 py-2.5 text-left font-medium text-ink-soft">
                  f grows
                </th>
                <th scope="col" className="px-4 py-2.5 text-left font-medium text-ink-soft">
                  Meaning
                </th>
              </tr>
            </thead>
            <tbody>
              {NOTATIONS.map(([name, grows, meaning]) => (
                <tr key={name} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-2.5 text-left font-mono font-semibold whitespace-nowrap text-ink">
                    {name}
                  </th>
                  <td className="px-4 py-2.5 whitespace-nowrap text-ink">{grows}</td>
                  <td className="px-4 py-2.5 text-ink-soft">{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Callout kind="tip" className="mt-6">
          Big O is not the same as "worst case". Best, average and worst case are three different questions about the
          same code, and each can be answered with O, Ω or Θ. Binary search is Θ(1) in its best case and Θ(log n) in its
          worst. When people say "binary search is O(log n)", they mean the worst case.
        </Callout>
      </LessonSection>

      <LessonSection id="classes" step={5} title="The growth rates you will meet">
        <Prose>
          <p>
            A handful of growth rates cover most real code. On one chart, the slow growers hug the floor and the fast
            ones shoot off the top before n reaches 10.
          </p>
        </Prose>
        <Figure className="mt-6" caption="Every common growth rate on one chart, n up to 16. Most leave the chart early.">
          <div className="rounded-stage bg-surface-sunken p-5 sm:p-8">
            <GrowthViewStatic chart={LADDER_CHART} frame={LADDER} />
          </div>
        </Figure>
        <GrowthTable className="mt-6" rows={ALL_CLASSES} sizes={[10, 100, 1000, 1_000_000]} />
        <Prose className="mt-6">
          <p>Each rate has a code shape that gives it away. Spotting the shape is usually all it takes to estimate the cost of a function.</p>
        </Prose>
        <ProblemTable className="mt-6" head={["Time", "The code shape", "Examples"]} rows={SHAPES} />
        <Prose className="mt-6">
          <p>
            Memory is measured the same way, counting only the extra memory the code allocates, not the input itself.
          </p>
        </Prose>
        <ProblemTable className="mt-6" head={["Memory", "The code shape", "Examples"]} rows={MEMORY} />
        <Callout kind="note" className="mt-6" title="From code to problems">
          Big O describes one program. The next lesson asks a bigger question: what is the best <em>any</em> program could
          do on a problem? That is what complexity classes such as P, NP and PSPACE are about.
        </Callout>
      </LessonSection>
    </>
  );
}
