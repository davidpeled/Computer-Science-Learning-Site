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
            A doorman who must stop anyone entering twice keeps a guest list and ticks off each name. A party of 50 means
            a list of 50 names, a festival of 50,000 a list of 50,000. The list grows with the crowd.
          </p>
          <p>
            Code that keeps something for every item, a copy of it, a note that it was seen, a computed result, needs
            memory in proportion to its input: linear space, written O(n).
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Storing one thing per input item is O(n) space. It is often the price of making code faster: remember instead of
          searching again.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch the memory">
        <Prose>
          <p>
            <code>firstRepeat</code> looks for an id that appears twice by remembering every id in a set. Each grid cell is
            one entry in the set; coral is the one just added. All ids here are different, the worst case, so the set
            keeps growing to the end.
          </p>
        </Prose>
        <GrowthVisualizer
          label="Counting the memory of firstRepeat"
          chart={CHART}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="where" step={3} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              Copies: <code>slice</code>, spread (<code>[...items]</code>), <code>map</code> and <code>filter</code> all
              build a new array of up to n items.
            </li>
            <li>A hash set or map of the items: deduplication, counting, grouping, lookups by id.</li>
            <li>Memoization with one cached answer per input, such as dynamic programming over a list.</li>
            <li>Recursion that goes one item deep per call, such as walking a linked list recursively: n frames on the stack.</li>
            <li>The merge buffer in merge sort.</li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Trading memory for time is usually a good deal: an O(n) set that turns O(n²) time into O(n) is worth it for any
          input bigger than a few dozen items. When memory is the tight resource, look for an in-place or streaming
          version instead.
        </Callout>
      </LessonSection>
    </>
  );
}
