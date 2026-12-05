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
            A knockout tournament with 64 players has 6 rounds, because 64 halves 6 times. In every round each remaining
            player plays once. Now picture a tournament where <em>every</em> player is busy in every round, say
            regrouping into ever bigger teams: 64 players times 6 rounds of work.
          </p>
          <p>
            That is the shape of n log n: a full pass over all n items, repeated on each of log n levels. It is the cost
            of the best general-purpose sorting algorithms, and the reason sorting a million items is quick.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Split the problem in half, solve both halves, and combine them in one linear pass: log n levels of O(n) work
          give O(n log n).
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it grow">
        <Prose>
          <p>
            Merge sort halves the list, sorts each half, and merges the sorted halves by repeatedly taking the smaller
            front item. The top row of the grid is the input; each row below is one level of merging, with sorted runs
            twice as long as the row above. The code does these merges depth first, half by half, but the same merges
            happen, and grouping them by level shows where the cost comes from.
          </p>
        </Prose>
        <GrowthVisualizer
          label="Counting the moves of merge sort"
          chart={CHART}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="numbers" step={3} title="In numbers">
        <GrowthTable
          rows={[CLASS_CURVES.linear, CLASS_CURVES.linearithmic, CLASS_CURVES.quadratic]}
          sizes={[16, 1000, 1_000_000]}
          highlight="linearithmic"
        />
        <Callout kind="note" className="mt-6">
          No sort that works only by comparing items can beat O(n log n) in general. There are n! possible orders, and
          each comparison at best halves the ones still possible, so it takes about log₂(n!) ≈ n log n comparisons.
        </Callout>
      </LessonSection>

      <LessonSection id="where" step={4} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              Sorting: merge sort always, heapsort always, quicksort on average. Built-in sorts such as{" "}
              <code>Array.prototype.sort</code> are O(n log n).
            </li>
            <li>Anything that sorts first: finding duplicates by sorting, the closest pair of points, scheduling by deadline.</li>
            <li>n operations on a heap or a balanced tree, each O(log n): building an index, a top-k with a priority queue.</li>
            <li>The fast Fourier transform, used in audio, images and multiplying huge numbers.</li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          "Sort it first" is often how O(n²) code becomes O(n log n): sorted data lets equal items sit next to each other
          and lets binary search replace a scan.
        </Callout>
      </LessonSection>
    </>
  );
}
