import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { ArrayVisualizer, ComplexityTable } from "@cs/algorithms-shared";
import { SOURCE } from "./source";
import { comparisons, record, SAMPLE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();
const SORTED = [...SAMPLE].sort((a, b) => a - b);
const COST = { shuffled: comparisons(SAMPLE), sorted: comparisons(SORTED) };

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A teacher sorting a pile of exams by grade could pick one exam, say a 70, and make two piles: everything below
            70 on the left, everything else on the right, with the 70 in the middle. That one exam is now exactly where it
            belongs, and the two piles never need to be compared with each other again. Sort each pile the same way, and
            the whole stack is in order.
          </p>
          <p>
            That is <strong>quicksort</strong>. The chosen item is the <strong>pivot</strong>, and splitting the rest around
            it is called <strong>partitioning</strong>. Merge sort splits first and does its work while merging back. Quicksort
            does its work while splitting, so there is nothing to merge: when every part is down to one item, the list is
            sorted, and it never needed a second list to do it.
          </p>
        </Prose>
        <KeyIdea className="mt-6">Partition around a pivot and the pivot lands in its final place. Then sort each side.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            This version takes the last item of each part as the pivot (blue). The pointer <code>j</code> walks through the
            part and compares each item with the pivot (amber). <code>i</code> marks where the next smaller item goes: when{" "}
            <code>j</code> finds one, the two swap (coral). At the end the pivot swaps into slot <code>i</code> and turns teal,
            for good. Items outside the part being partitioned are dimmed.
          </p>
        </Prose>
        <ArrayVisualizer label="Quicksort, step by step" timeline={TIMELINE} code={{ source: SOURCE, lang: "typescript" }} />
      </LessonSection>

      <LessonSection id="cost" step={3} title="How fast is it?">
        <Prose>
          <p>
            Each round of partitioning looks at every item once, which is n work. If the pivot splits its part roughly in
            half, there are about log n rounds, so the whole sort is <strong>n × log n</strong>, the same as merge sort. In
            practice quicksort is usually faster: it moves items within one list, which is kind to the CPU cache, and it
            needs no extra list, only the recursion, about log n calls deep.
          </p>
          <p>
            The risk is a bad pivot. Feed this version a list that is <em>already sorted</em> and the last item is always the
            largest: every partition peels off one item and leaves everything else on one side. The {SAMPLE.length} items
            above took {COST.shuffled} comparisons. The same {SAMPLE.length} items in sorted order take {COST.sorted}, every
            pair compared once. That is <strong>n²</strong>, as slow as bubble sort.
          </p>
        </Prose>
        <ComplexityTable
          className="mt-6"
          complexity={{ time: { best: "O(n log n)", average: "O(n log n)", worst: "O(n²)" }, space: "O(log n)", stable: false, inPlace: true }}
        />
      </LessonSection>

      <LessonSection id="when" step={4} title="When to use it">
        <Prose>
          <p>
            Quicksort is the default choice for sorting numbers and other plain values in memory. C&rsquo;s{" "}
            <code>qsort</code>, C++&rsquo;s <code>std::sort</code>, Go&rsquo;s <code>sort</code> and Java&rsquo;s{" "}
            <code>Arrays.sort</code> for numbers are all built on it. They avoid the worst case by choosing the pivot more
            carefully (the middle of three items, or a random one) and by switching to another sort when the recursion gets
            too deep.
          </p>
          <p>
            Reach for merge sort instead when you need a <strong>stable</strong> sort, where equal items keep their order, or
            when the worst case must be predictable. Swapping across the list is what makes quicksort fast, and it is also
            what makes it unstable.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Always picking the first or last item as the pivot is fine for a lesson and dangerous in production: sorted or
          nearly sorted data is common, and it is exactly the input that makes this pivot slow. Pick a random item, or the
          middle of the first, middle and last.
        </Callout>
      </LessonSection>
    </>
  );
}
