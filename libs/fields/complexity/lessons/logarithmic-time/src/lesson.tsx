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
            Fold a sheet of paper in half, then in half again. After ten folds it has 1,024 layers. Run it backwards:
            1,024 things can be halved ten times before one is left. A million can be halved only twenty times, and a
            billion thirty.
          </p>
          <p>
            That count, how many times n can be halved, is the logarithm of n (base 2). Code that throws away half of
            what is left at every step needs about log n steps, written O(log n). It grows so slowly that it feels almost
            constant.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          If each step cuts the problem in half, the steps are O(log n): doubling the input adds just one more step.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it grow">
        <Prose>
          <p>
            Binary search looks for a number in a sorted list. The grid is the list; each probe looks at the middle of
            the part that is left, and the half that cannot hold the target fades out. The target here is larger than
            every item, the worst case, so the search runs until nothing is left.
          </p>
        </Prose>
        <GrowthVisualizer
          label="Counting the probes of binary search"
          chart={CHART}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="numbers" step={3} title="In numbers">
        <GrowthTable
          rows={[CLASS_CURVES.logarithmic, CLASS_CURVES.linear]}
          sizes={[16, 1000, 1_000_000, 1_000_000_000]}
          highlight="logarithmic"
        />
        <Callout kind="note" className="mt-6">
          The base of the logarithm does not matter in O notation. log₂ n and log₁₀ n differ by a constant factor (about
          3.3), and constant factors are dropped. That is why it is written just log n.
        </Callout>
      </LessonSection>

      <LessonSection id="where" step={4} title="Where you meet it">
        <Prose>
          <ul>
            <li>Binary search in a sorted array, and <code>git bisect</code> over commits.</li>
            <li>
              Finding, adding or removing a key in a balanced search tree, such as the B-trees behind database indexes.
            </li>
            <li>Adding to or taking from a heap (a priority queue): an item moves one level per step, and a heap of n items has log n levels.</li>
            <li>Counting the digits of a number, or repeated squaring for fast powers.</li>
          </ul>
          <p>The price is order: halving only works when one probe can rule out a whole half, which needs sorted or structured data.</p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Look for a loop whose variable is multiplied or divided, not added to: <code>i *= 2</code> or{" "}
          <code>n = n / 2</code>. That loop runs about log n times.
        </Callout>
      </LessonSection>
    </>
  );
}
