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
            In a hotel, the receptionist does not knock on every door to find room 512. The number says which floor and
            which door, so they walk straight there. A hotel with ten rooms or a thousand, it is the same short walk.
          </p>
          <p>
            Code that can compute where its answer is, instead of searching for it, runs in constant time. The number of
            steps does not grow with the input. That is written O(1).
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          O(1) means the cost has a ceiling that does not depend on n. It does not mean one step, only the same handful of
          steps for any input.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it grow (or not)">
        <Prose>
          <p>
            <code>newestEntry</code> returns the last entry of a log. The grid is the log, one cell per entry, and only
            the cell the code touches lights up. Each run lands on the chart as a dot: entries across, steps up.
          </p>
        </Prose>
        <GrowthVisualizer
          label="Counting the steps of newestEntry"
          chart={CHART}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="numbers" step={3} title="In numbers">
        <GrowthTable
          rows={[CLASS_CURVES.constant, CLASS_CURVES.logarithmic, CLASS_CURVES.linear]}
          sizes={[10, 1000, 1_000_000]}
          highlight="constant"
        />
      </LessonSection>

      <LessonSection id="where" step={4} title="Where you meet it">
        <Prose>
          <ul>
            <li>Reading or writing an array slot by index, and the length of an array.</li>
            <li>Pushing onto or popping off a stack, adding to the back of a queue.</li>
            <li>
              Looking up a key in a hash map or a set, on average. A bad hash function or an attack that forces
              collisions can make one lookup walk many entries.
            </li>
            <li>Arithmetic on fixed-size numbers, comparisons, assignments.</li>
          </ul>
          <p>
            Two jumps, or ten, or a loop that always stops after three rounds: all still O(1). What matters is that the
            count has a ceiling that does not move when the input does.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          "Amortized O(1)" means usually instant, occasionally slow. Appending to a dynamic array copies everything when
          it runs out of room, but that happens so rarely that the average stays constant.
        </Callout>
      </LessonSection>
    </>
  );
}
