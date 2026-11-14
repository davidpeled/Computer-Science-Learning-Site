import { Callout, KeyIdea, LessonSection, Prose } from "@/design-system";
import { ComplexityTable } from "../../components/complexity-table";
import { ArrayVisualizer } from "../../visuals/array-visualizer";
import { SOURCE } from "./source";
import { record } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Picture bubbles in a glass of soda. The big ones rise faster than the small ones, so after a while the
            biggest has reached the top. Bubble sort does exactly that to a list.
          </p>
          <p>
            Walk along the list and look at two neighbors at a time. If the left one is bigger, swap them. A big value
            keeps winning those comparisons, so it is carried all the way to the end. That is one <strong>pass</strong>.
            After it, the biggest value is in its final place, and the next pass only has to cover what is left.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Swap neighbors that are out of order. Every pass floats the biggest remaining value to the end.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            Each bubble's size is its value. The amber bubbles are the pair being compared, and a bubble that floats up
            is being carried right. Teal bubbles are done.
          </p>
        </Prose>
        <ArrayVisualizer
          label="Bubble sort, step by step"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="cost" step={3} title="How fast is it?">
        <Prose>
          <p>
            Each pass looks at almost every neighbor pair, and it takes up to n passes. That is about n × n comparisons,
            so doubling the list makes the work about four times bigger. The early exit rescues a list that is already
            sorted: one pass with no swaps and it stops.
          </p>
        </Prose>
        <ComplexityTable
          className="mt-6"
          complexity={{ time: { best: "O(n)", average: "O(n²)", worst: "O(n²)" }, space: "O(1)", stable: true, inPlace: true }}
        />
      </LessonSection>

      <LessonSection id="when" step={4} title="When to use it">
        <Prose>
          <p>
            Almost never in production. It is easy to write and to explain, which makes it the classic first sorting
            algorithm, and it is fine for a handful of items. For real work use the sort your language ships with, or
            read the merge sort lesson.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Without the <code>swapped</code> flag, bubble sort does the full n² work even on a sorted list. The flag is the
          difference between O(n) and O(n²) on nearly sorted data.
        </Callout>
      </LessonSection>
    </>
  );
}
