import { Callout, KeyIdea, LessonSection, Prose } from "@/design-system";
import { ComplexityTable } from "../../components/complexity-table";
import { BucketVisualizer } from "../../visuals/bucket-visualizer";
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
            Sorting a pile of exam papers by name is slow if you compare every paper with every other. A faster way: put
            out one box per letter, drop each paper in its box without looking at the others, then tidy each small box
            and stack the boxes in order.
          </p>
          <p>
            That is bucket sort. A value's size tells you which bucket it belongs in, so spreading values out costs one
            step each. The buckets already follow each other in order, so only the contents of each bucket need sorting.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Spread values into range buckets, sort each small bucket, then read the buckets in order.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            Each value flies into the bucket that owns its range. Watch the bucket piles grow, then get tidied, then
            empty from left to right into the sorted row at the bottom.
          </p>
        </Prose>
        <BucketVisualizer
          label="Bucket sort, step by step"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="cost" step={3} title="How fast is it?">
        <Prose>
          <p>
            When values spread evenly, each of k buckets holds about n / k items, so sorting them is cheap and the whole
            thing is about n + k. But it only works that well when the values are spread out. If most land in one bucket,
            that bucket is the whole problem again.
          </p>
        </Prose>
        <ComplexityTable
          className="mt-6"
          complexity={{ time: { best: "O(n + k)", average: "O(n + k)", worst: "O(n²)" }, space: "O(n + k)", stable: true, inPlace: false }}
        />
      </LessonSection>

      <LessonSection id="when" step={4} title="When to use it">
        <Prose>
          <p>
            Reach for it when the values are numbers with a known range and spread fairly evenly: percentages, scores,
            sensor readings, uniform random numbers. It is a poor fit for values with unknown range or heavy clumping,
            where a comparison sort like merge sort has no bad inputs.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Stable only holds if the sort inside each bucket is stable. The built-in <code>Array.prototype.sort</code> is.
        </Callout>
      </LessonSection>
    </>
  );
}
