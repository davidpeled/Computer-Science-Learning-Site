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
            Twenty people meet and everyone shakes hands with everyone else. Each person shakes 19 hands, and the room
            shakes 190 in total. Now make it forty people: not twice as many handshakes, but 780, four times as many.
            Every newcomer has to greet everybody who is already there.
          </p>
          <p>
            Code that compares every item with every other item behaves the same way. Its work grows with the{" "}
            <em>square</em> of the input, so it is called quadratic, written O(n²).
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A loop inside a loop over the same data is usually O(n²): double the input and the work grows four times.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it grow">
        <Prose>
          <p>
            <code>hasDuplicate</code> checks a list of names for a repeat by comparing every pair. The grid on the left has
            one cell per pair of names; the code only compares the cells right of the diagonal, because{" "}
            <code>j</code> starts at <code>i + 1</code>. Each finished run becomes a dot on the chart: its size against
            the comparisons it made. The names are all different, which is the worst case: no early return.
          </p>
        </Prose>
        <GrowthVisualizer
          label="Counting the comparisons of hasDuplicate"
          chart={CHART}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
        <Callout kind="note" className="mt-6">
          Skipping the pairs below the diagonal halves the work, from n² to n(n−1)/2. It is a real saving, and it is
          still O(n²): halving does not change how the work <em>grows</em>.
        </Callout>
      </LessonSection>

      <LessonSection id="numbers" step={3} title="In numbers">
        <Prose>
          <p>
            Quadratic code feels fine in tests with ten items and falls over in production with a hundred thousand. At a
            billion simple steps per second, n² steps for a million items take about 17 minutes.
          </p>
        </Prose>
        <GrowthTable
          className="mt-6"
          rows={[CLASS_CURVES.linear, CLASS_CURVES.linearithmic, CLASS_CURVES.quadratic]}
          sizes={[10, 1000, 100_000, 1_000_000]}
          highlight="quadratic"
        />
      </LessonSection>

      <LessonSection id="where" step={4} title="Where you meet it">
        <Prose>
          <ul>
            <li>Nested loops over the same list: duplicates, closest pair, "does any two add up to x".</li>
            <li>
              Hidden inner loops: <code>list.includes(x)</code>, <code>indexOf</code> or <code>remove</code> inside a loop
              over the list. One line, but each call walks the list again.
            </li>
            <li>Simple sorts such as bubble sort and insertion sort.</li>
            <li>Building a string by repeated concatenation in languages where each step copies the whole string.</li>
          </ul>
          <p>
            The usual way out is to remember what you have seen. Putting names into a hash set turns{" "}
            <code>hasDuplicate</code> into one pass, O(n) time, at the price of O(n) memory. Sorting first and comparing
            neighbors gives O(n log n) time with little extra memory.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Three nested loops over the same data are cubic, O(n³), and the pattern continues: k nested loops give O(nᵏ).
          All of these are polynomial time. They grow fast, but nothing like the exponential classes.
        </Callout>
      </LessonSection>
    </>
  );
}
