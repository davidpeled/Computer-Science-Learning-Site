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
            Sorting a huge pile is hard. Sorting a pile of one card is free. Merge sort leans on that: keep cutting the
            pile in half until every piece is a single card, then glue pieces back together two at a time.
          </p>
          <p>
            Gluing is the clever part. Two <em>already sorted</em> piles merge in one sweep: look at the top card of each
            pile, take the smaller, repeat. You never need to look deeper than the fronts.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Split until trivial, then merge sorted halves. Merging two sorted lists takes one pass.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            Blue marks the left half being split off. During a merge, coral items are the merged output so far, and the
            amber pair are the two fronts being compared. The pointers <code>i</code> and <code>j</code> are those fronts.
          </p>
        </Prose>
        <ArrayVisualizer
          label="Merge sort, step by step"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="cost" step={3} title="How fast is it?">
        <Prose>
          <p>
            Halving a list of n items takes about log n rounds, and each round merges every item once, which is n work.
            So n × log n, in every case. A million items need about 20 million steps, where bubble sort would need a
            trillion. The price is memory: merging copies the halves into extra space.
          </p>
        </Prose>
        <ComplexityTable
          className="mt-6"
          complexity={{ time: { best: "O(n log n)", average: "O(n log n)", worst: "O(n log n)" }, space: "O(n)", stable: true, inPlace: false }}
        />
      </LessonSection>

      <LessonSection id="when" step={4} title="When to use it">
        <Prose>
          <p>
            Merge sort is predictable: the worst case is the same as the average. It is stable, so equal items keep their
            order, which matters when you sort records by one field after another. It also works on data that does not
            fit in memory, because merging only reads two streams from the front. Many standard libraries use a
            merge-based sort for exactly these reasons.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          The <code>{"<="}</code> in <code>merge</code> is what makes it stable. With <code>{"<"}</code>, equal items from the
          right half would jump ahead of their twins on the left.
        </Callout>
      </LessonSection>
    </>
  );
}
