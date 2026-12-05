import { Callout, CodeBlock, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { ClassMapVisualizer, ProblemTable } from "@cs/complexity-shared";
import { MAP, record } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

const PROBLEM_VS_ALGORITHM = `// The problem: a yes/no question about any input.
//   "Is there a path from s to t in this graph?"
//
// Algorithms that answer it:
function hasPath(graph: Graph, s: Node, t: Node): boolean { /* breadth-first search: O(V + E) */ }
function hasPathSlowly(graph: Graph, s: Node, t: Node): boolean { /* try every route: O(V!) */ }
//
// The problem is in P because SOME algorithm answers it in polynomial time.
// One slow algorithm says nothing about the problem.`;

const CLASSES: [string, string, string][] = [
  ["L", "O(log n) memory", "Answer with a few counters and pointers into the input."],
  ["NL", "O(log n) memory, with guessing", "Like L, but the program may guess, and a yes needs only one lucky series of guesses."],
  ["P", "polynomial time", "Answer in n^k steps for some fixed k. What 'efficient' means in theory."],
  ["NP", "polynomial-time checking", "A yes answer comes with a short proof that can be checked in polynomial time."],
  ["co-NP", "polynomial-time refuting", "A no answer comes with a short proof that can be checked in polynomial time."],
  ["PSPACE", "polynomial memory", "Answer with n^k memory, taking as long as it takes."],
  ["EXPTIME", "exponential time", "Answer in 2^(n^k) steps."],
  ["EXPSPACE", "exponential memory", "Answer with 2^(n^k) memory."],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="From programs to problems">
        <Prose>
          <p>
            Big O describes one piece of code: this loop is O(n²). A complexity class describes a <em>problem</em>: the
            best any program could ever do on it. Sorting is a problem; bubble sort and merge sort are two programs for
            it. The problem is as easy as its best program.
          </p>
          <p>
            Classes are about <strong>decision problems</strong>, questions with a yes or no answer, because they are
            the easiest to compare. That loses little: "find the shortest route" becomes "is there a route of length at
            most k?", and a program that answers the yes/no version can usually be used to find the route itself.
          </p>
        </Prose>
        <CodeBlock className="mt-6" code={PROBLEM_VS_ALGORITHM} lang="typescript" />
        <KeyIdea className="mt-6">
          A complexity class is the set of all yes/no problems that some program can answer within a budget of time or
          memory, measured against the length n of the input.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="rules" step={2} title="Why polynomial is the line">
        <Prose>
          <p>
            The budgets are coarse on purpose. Any ordinary computer, any language, can simulate any other with at most
            a polynomial slowdown, so "polynomial time" means the same thing on a laptop, a phone or a Turing machine.
            Exact running times do not survive that translation; the class does.
          </p>
          <p>
            Polynomial is also where growth stays manageable: double the input and n³ code takes 8 times longer. 2ⁿ code
            squares its running time instead. So theory draws its main line between polynomial (tractable) and
            exponential (not), even though an n¹⁰⁰ algorithm would be useless in practice. Such algorithms are rare;
            once a problem is shown to be in P, the exponent usually comes down to 2 or 3.
          </p>
        </Prose>
        <ProblemTable className="mt-6" head={["Class", "Budget", "In plain words"]} rows={CLASSES} />
      </LessonSection>

      <LessonSection id="map" step={3} title="The map">
        <Prose>
          <p>
            Every class can afford what a smaller one can: a program that runs in polynomial time can only touch
            polynomially many memory cells, so P sits inside PSPACE. Stacking these facts gives one map. Watch it build
            up from the inside, with a few well-known problems placed where they belong.
          </p>
        </Prose>
        <ClassMapVisualizer label="The classes, step by step" map={MAP} timeline={TIMELINE} />
        <Callout kind="note" className="mt-6" title="Two regions are not budgets">
          NP-complete and NP-hard are defined by <em>reductions</em>:
          translating one problem into another. They get their own lessons, as does every class on the map.
        </Callout>
      </LessonSection>

      <LessonSection id="open" step={4} title="What is proven and what is open">
        <Prose>
          <p>
            The chain L ⊆ NL ⊆ P ⊆ NP ⊆ PSPACE ⊆ EXPTIME ⊆ EXPSPACE is proven. So are a few walls, by the{" "}
            <em>hierarchy theorems</em>: with strictly more time, or strictly more memory, a program can answer
            strictly more questions. That gives P ≠ EXPTIME, NL ≠ PSPACE and PSPACE ≠ EXPSPACE.
          </p>
          <p>
            So somewhere between P and EXPTIME at least one inclusion is strict, but nobody knows which. Whether P equals
            NP is the most famous open problem in computer science, with a million-dollar prize on it. The map draws
            the answers most researchers expect: every region different.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          When someone says a problem is "NP", they usually mean NP-hard, as in "do not expect a fast exact algorithm".
          Being in NP is a statement about checking, and every problem in P is in NP too.
        </Callout>
      </LessonSection>
    </>
  );
}
