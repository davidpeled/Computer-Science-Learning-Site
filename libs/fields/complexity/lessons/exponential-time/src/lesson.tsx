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
            A legend says the inventor of chess asked for one grain of rice on the first square, two on the second, four
            on the third, doubling every square. The king laughed, then ran out of rice: the last square alone needs more
            than all the rice ever grown.
          </p>
          <p>
            Code that, for each item, tries both "with it" and "without it" is that chessboard. Every item doubles the
            work, so n items cost 2ⁿ. That is exponential time, written O(2ⁿ). It is fine for 10 items and hopeless for
            100.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Trying every subset is O(2ⁿ): adding one item doubles the work. Exponential code does not get slow, it hits a
          wall.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it grow">
        <Prose>
          <p>
            <code>canPay</code> asks whether some of your gift cards add up to an exact total. It recurses twice per card,
            once using it and once skipping it, and checks a combination when every card has been decided. Each grid cell
            is one combination checked, named by the cards it used. No combination reaches the total, so it has to check
            them all.
          </p>
        </Prose>
        <GrowthVisualizer
          label="Counting the combinations canPay checks"
          chart={CHART}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="numbers" step={3} title="In numbers">
        <Prose>
          <p>At a billion checks per second, 2ⁿ checks take:</p>
          <ul>
            <li>n = 30: about one second.</li>
            <li>n = 40: about 18 minutes.</li>
            <li>n = 50: about 13 days.</li>
            <li>n = 60: about 36 years.</li>
          </ul>
        </Prose>
        <GrowthTable
          className="mt-6"
          rows={[CLASS_CURVES.quadratic, CLASS_CURVES.cubic, CLASS_CURVES.exponential]}
          sizes={[10, 20, 40, 100]}
          highlight="exponential"
        />
        <Callout kind="note" className="mt-6">
          A faster computer barely helps. A machine a thousand times faster handles only about 10 more items in the same
          time, because 2¹⁰ ≈ 1,000.
        </Callout>
      </LessonSection>

      <LessonSection id="where" step={4} title="Where you meet it">
        <Prose>
          <ul>
            <li>Brute force over subsets: which items to pack, which features to turn on, which tests to run.</li>
            <li>
              Recursion that branches twice without remembering answers, such as the textbook{" "}
              <code>fib(n) = fib(n − 1) + fib(n − 2)</code>, which recomputes the same values again and again.
            </li>
            <li>Trying every assignment of true and false to n variables (SAT), or every coloring of a map.</li>
          </ul>
          <p>
            The ways out: remember answers you already computed (memoization and dynamic programming turn{" "}
            <code>fib</code> into O(n), and this gift card problem into O(n × total)), prune branches that cannot win, or
            settle for a good answer instead of the best one.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Exponential is not always a bug. For some problems nobody knows anything fundamentally faster; much of computer
          security relies on that, since guessing a 128-bit key means trying up to 2¹²⁸ keys.
        </Callout>
      </LessonSection>
    </>
  );
}
