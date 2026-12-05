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
            To turn a row of books around on a shelf, you do not need a second shelf. Take the two end books, swap them,
            step inwards, repeat. Your two hands are all the extra room you need, for ten books or a thousand.
          </p>
          <p>
            Memory complexity counts the <em>extra</em> memory code needs besides its input, and how that grows with the
            input. Code that gets by with a fixed number of variables uses constant space, written O(1). It is also called
            working "in place".
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          O(1) space means a fixed handful of variables, whatever n is. The input itself is not counted, only what the
          code adds.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch the memory">
        <Prose>
          <p>
            <code>reverseInPlace</code> reverses a list by swapping from both ends. The grid shows the extra memory: one
            cell per variable the code creates. Coral is a slot being written. Each run lands on the chart as a dot: list
            length across, peak extra memory up.
          </p>
        </Prose>
        <GrowthVisualizer
          label="Counting the extra memory of reverseInPlace"
          chart={CHART}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="where" step={3} title="Where you meet it">
        <Prose>
          <ul>
            <li>A loop with counters and running totals: sum, maximum, count, average.</li>
            <li>Two-pointer techniques on arrays: reversing, partitioning, merging from the back.</li>
            <li>Sorting in place: heapsort, insertion sort, and quicksort apart from its recursion.</li>
            <li>Streaming: reading a huge file line by line and keeping only a running result.</li>
          </ul>
          <p>
            It matters when the input is huge (a log file bigger than memory), when many copies run at once (a server
            handling thousands of requests), or on small devices.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Recursion is not free memory. Every call waiting for an answer keeps a frame on the call stack, so a recursive
          function that goes n calls deep uses O(n) space even if it declares no arrays.
        </Callout>
        <Callout kind="note" className="mt-4">
          In-place code changes its input. If the caller still needs the original, a copy (O(n) space) is the honest
          price, so say in the function name or docs which one you do, as <code>reverseInPlace</code> does.
        </Callout>
      </LessonSection>
    </>
  );
}
