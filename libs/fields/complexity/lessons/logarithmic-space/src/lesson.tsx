import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { GrowthVisualizer } from "@cs/complexity-shared";
import { SOURCE } from "./source";
import { CHART, record } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            You ask a colleague a question, they ask their manager, who asks a director. Until the answer comes back down,
            everyone in the chain is waiting with the question in mind. The memory in use is the length of the chain, not
            the size of the company.
          </p>
          <p>
            A recursive call works the same way. Each call that is waiting for a deeper call keeps a <em>frame</em> on the
            call stack with its parameters and local variables. The memory a recursion needs is the depth of the deepest
            chain of open calls. When every call halves the problem, that depth is about log n: O(log n) space.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A recursion's memory is its depth, not its total number of calls. Halving at each level keeps the depth, and
          the memory, at O(log n).
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch the memory">
        <Prose>
          <p>
            <code>find</code> is binary search written recursively. Each grid cell is one frame on the call stack, labeled
            with how many items that call still looks at. Coral is the newest frame. The target is bigger than every item,
            so the search goes as deep as it can before it gives up.
          </p>
        </Prose>
        <GrowthVisualizer
          label="Counting the stack frames of a recursive binary search"
          chart={CHART}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="where" step={3} title="Where you meet it">
        <Prose>
          <ul>
            <li>Recursive binary search, and search or insertion in a balanced tree written recursively.</li>
            <li>
              Quicksort, on average: it recurses into halves, so about log n calls are open at once. Implementations
              recurse into the smaller part first to guarantee that, even when the pivots are bad.
            </li>
            <li>Divide and conquer that handles one half at a time, such as fast power (<code>x^n</code> by squaring).</li>
          </ul>
          <p>
            Merge sort recurses log n deep too, but its merge step needs an O(n) buffer, so its total extra memory is
            O(n). Add up every kind of extra memory, the stack and the data, and keep the largest.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          The call stack is small, often around a megabyte. O(log n) depth never comes near it, but a recursion that goes
          one item at a time (O(n) depth) can crash with a stack overflow on a large input.
        </Callout>
      </LessonSection>
    </>
  );
}
