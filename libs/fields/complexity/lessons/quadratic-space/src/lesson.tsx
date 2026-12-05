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
            Old road atlases had a mileage chart: every city down the side, every city across the top, the distance
            where row and column meet. Ten cities make a chart of 100 boxes. A hundred cities would need 10,000, and the
            chart would no longer fit on a page.
          </p>
          <p>
            Code that stores something for every <em>pair</em> of items builds that chart: n rows of n slots, so memory
            grows with n². That is quadratic space, written O(n²).
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A table with a row and a column per item is O(n²) space. Double the items and it needs four times the memory.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch the memory">
        <Prose>
          <p>
            <code>distanceTable</code> builds the mileage chart for stops along one road. Each grid cell is one slot of the
            table; coral is the row just added. Each run lands on the chart as a dot: stops across, slots up.
          </p>
        </Prose>
        <GrowthVisualizer
          label="Counting the memory of distanceTable"
          chart={CHART}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
        <Callout kind="note" className="mt-6">
          The table is symmetric (the distance from a to b equals b to a) and its diagonal is all zeros, so storing only
          one triangle saves about half. That is still O(n²): half of n² grows just as fast.
        </Callout>
      </LessonSection>

      <LessonSection id="where" step={3} title="Where you meet it">
        <Prose>
          <ul>
            <li>Distance and similarity matrices, and pairwise comparisons that are kept, not just checked.</li>
            <li>A graph stored as an adjacency matrix: n × n slots, even if most nodes have only a few neighbors.</li>
            <li>
              Dynamic programming over two sequences, such as edit distance or a diff between two files: a table of
              length × length.
            </li>
            <li>An image or a board game grid with n pixels or squares per side.</li>
          </ul>
          <p>
            The ways out: store only the pairs that exist (an adjacency list for a sparse graph takes O(n + edges)); keep
            only the rows you still need (edit distance needs just the previous row, O(n)); or compute a pair when it is
            asked for instead of storing them all.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Filling an O(n²) table also takes at least O(n²) time, one step per slot. Quadratic memory always comes with
          quadratic time, but quadratic time does not need quadratic memory.
        </Callout>
      </LessonSection>
    </>
  );
}
