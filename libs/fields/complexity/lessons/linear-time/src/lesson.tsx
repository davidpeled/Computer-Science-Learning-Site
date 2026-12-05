import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { CLASS_CURVES, GrowthTable, GrowthVisualizer } from "@cs/complexity-shared";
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
            To find the tallest person in a room, you have to look at everyone. Skip one and they might be the tallest. A
            room twice as full takes twice as long, and that is fair: the answer could be anywhere.
          </p>
          <p>
            Code that handles each item once, or a fixed number of times, runs in linear time: its work grows in step with
            the input. That is written O(n).
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          One pass over the data is O(n). When the answer could depend on any item, O(n) is the best you can do.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it grow">
        <Prose>
          <p>
            <code>highest</code> finds the biggest price in a list. The grid holds the prices; amber is the one being
            looked at, and the field color marks the best so far. Each finished run lands on the chart as a dot.
          </p>
        </Prose>
        <GrowthVisualizer
          label="Counting the looks of highest"
          chart={CHART}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="numbers" step={3} title="In numbers">
        <GrowthTable
          rows={[CLASS_CURVES.logarithmic, CLASS_CURVES.linear, CLASS_CURVES.quadratic]}
          sizes={[10, 1000, 1_000_000]}
          highlight="linear"
        />
        <Callout kind="note" className="mt-6">
          Two passes over the data, or a pass that does five things per item, is still O(n): 2n and 5n grow in step with
          n. The constant matters when you tune code, but not for the class.
        </Callout>
      </LessonSection>

      <LessonSection id="where" step={4} title="Where you meet it">
        <Prose>
          <ul>
            <li>Sum, minimum, maximum, average, count: anything that has to see every item.</li>
            <li>Searching an unsorted list, <code>includes</code>, <code>indexOf</code>, <code>find</code>.</li>
            <li><code>map</code>, <code>filter</code>, copying an array, reading a file line by line.</li>
            <li>Building a hash map of the items, then answering questions with O(1) lookups.</li>
          </ul>
          <p>
            Linear is often the target when improving slower code: a nested loop (O(n²)) can frequently become one pass
            plus a hash set.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Watch for linear calls inside a loop. <code>items.includes(x)</code> is O(n) on its own, so calling it for
          every item turns the whole loop into O(n²).
        </Callout>
      </LessonSection>
    </>
  );
}
