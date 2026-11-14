import { Callout, KeyIdea, LessonSection, Prose } from "@/design-system";
import { ComplexityTable } from "../../components/complexity-table";
import { ArrayVisualizer } from "../../visuals/array-visualizer";
import { BISECT_SOURCE, SEARCH_SOURCE } from "./source";
import { recordBisect, recordSearch } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const BISECT = recordBisect();
const SEARCH = recordSearch();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            I am thinking of a number from 1 to 100. You guess 50 and I say "higher". Now you know it is not 1 to 50, so
            half of the numbers are gone with one question. Guess 75, "lower", and another half goes. Nobody guesses 1, 2,
            3 in a row, because every answer can rule out half of what is left.
          </p>
          <p>
            That only works because the numbers have an order. An answer of "higher" tells you about <em>every</em> number
            below the guess, not just that one. Binary search is this game played on sorted data.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          In sorted data, look at the middle. One comparison tells you which half cannot hold the answer, so throw it away
          and repeat.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="bisect" step={2} title="A real use: finding the commit that broke the build">
        <Prose>
          <p>
            Tests passed last week and fail today. Between them sit 16 commits, and one of them broke things. You could
            check out each commit and run the tests, but every run means a build, so that is slow.
          </p>
          <p>
            Commits are in time order, and once the bug appears it stays: every commit after the culprit fails too. That
            is "higher or lower" again. <code>git bisect</code> checks out the middle commit, you say good or bad, and it
            halves the candidates. The bars are the commits. Amber is the one under test, teal passed, coral failed, and
            faded commits are ruled out.
          </p>
        </Prose>
        <ArrayVisualizer
          label="git bisect, step by step"
          timeline={BISECT}
          code={{ source: BISECT_SOURCE, lang: "typescript" }}
        />
        <Callout kind="note" className="mt-6">
          This version looks for the <em>first</em> bad commit, so when a commit fails it keeps that commit in play
          (<code>hi = mid</code>), because it might be the culprit. The classic version below can drop the middle item.
        </Callout>
      </LessonSection>

      <LessonSection id="watch" step={3} title="The same thing on a plain list">
        <Prose>
          <p>
            Searching for a value is the same loop. <code>lo</code> and <code>hi</code> mark the part of the list where
            the target could still be, and <code>mid</code> is the one you look at. Here we look for 47. If the middle is
            too small, the target is to its right; if too large, to its left. When <code>lo</code> passes{" "}
            <code>hi</code> nothing is left, so the value is not there.
          </p>
        </Prose>
        <ArrayVisualizer
          label="Binary search for 47, step by step"
          timeline={SEARCH}
          code={{ source: SEARCH_SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            Every round halves the candidates, so n items take about log₂ n rounds. A thousand items need 10 checks, a
            million need 20, a billion need 30. Doubling the data adds <em>one</em> check. The best case is the lucky one
            where the first middle item is the target.
          </p>
        </Prose>
        <ComplexityTable
          className="mt-6"
          complexity={{ time: { best: "O(1)", average: "O(log n)", worst: "O(log n)" }, space: "O(1)" }}
        />
      </LessonSection>

      <LessonSection id="when" step={5} title="When to use it">
        <Prose>
          <p>
            Use it when the data is sorted, or when a yes/no question flips once along an ordered range, like the commits
            above, "what is the smallest size that fits?" or "when did this metric first go over the limit?". Database
            indexes, sorted lookup tables and library functions such as <code>bisect</code> in Python rely on it.
          </p>
          <p>
            It does not help on unsorted data, and sorting first costs n log n, so sorting once pays off only when you
            search many times. If you only look things up by key, a hash map is faster still.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Binary search is easy to get subtly wrong: off-by-one on <code>lo</code> and <code>hi</code>, or a loop that
          never ends because <code>lo = mid</code> does not move. In languages with fixed-size integers,{" "}
          <code>(lo + hi) / 2</code> can overflow on huge arrays; <code>lo + (hi - lo) / 2</code> is safe.
        </Callout>
      </LessonSection>
    </>
  );
}
