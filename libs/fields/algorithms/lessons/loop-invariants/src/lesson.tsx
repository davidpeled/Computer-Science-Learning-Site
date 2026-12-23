import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { ArrayVisualizer } from "@cs/algorithms-shared";
import { BUGGY_SOURCE, LARGEST_SOURCE, SEARCH_SOURCE } from "./source";
import { LUCKY_TARGET, MISSING, recordBuggy, recordLargest, recordSearch } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const LARGEST = recordLargest();
const SEARCH = recordSearch();
const BUGGY = recordBuggy();

const EXAMPLES: [string, string, string][] = [
  ["Bubble sort", "The last k items are the k largest, in order", "k reaches n: all in order"],
  ["Merging two sorted lists", "The output is sorted, and nothing left in either list is smaller than its last item", "Both lists are empty: everything is in the output"],
  ["Quicksort's partition", "Items before the boundary are smaller than the pivot; items from it to the scan are not", "The scan reaches the end: two clean halves"],
  ["Breadth-first search", "Every place found so far has its shortest distance", "The queue is empty: true for every reachable place"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A loop may run a million rounds, and you cannot check each one. So find a sentence about the variables that is true
            before the first round and that every round keeps true. Then it is still true when the loop ends, however many rounds
            that took. That sentence is a <strong>loop invariant</strong>.
          </p>
          <p>Proving a loop right takes three short arguments:</p>
          <ul>
            <li>
              <strong>Start.</strong> The invariant is true before the first round.
            </li>
            <li>
              <strong>Keep.</strong> If it is true before a round, it is true after that round.
            </li>
            <li>
              <strong>Finish.</strong> The loop ends, and the invariant together with the reason it ended gives the result you want.
            </li>
          </ul>
        </Prose>
        <KeyIdea className="mt-6">
          Do not follow the loop. Find the one sentence that never stops being true, and choose it so that at the end it says the
          job is done.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch a sentence stay true">
        <Prose className="mb-6">
          <p>
            Finding the largest item is a loop you would trust anyway, which makes it a good first proof. The invariant is “best is
            the largest of the first i items”. In the middle of a round it can be false for a moment. What counts is that it is
            true again when the round ends.
          </p>
        </Prose>
        <ArrayVisualizer label="Finding the largest item with its invariant, step by step" timeline={LARGEST} code={{ source: LARGEST_SOURCE, lang: "typescript", label: "largest.ts" }} />
        <Callout kind="note" className="mt-6">
          Start and Keep are the base case and the step of a <TextLink to="/logic/proof-by-induction">proof by induction</TextLink>{" "}
          on the number of rounds.
        </Callout>
      </LessonSection>

      <LessonSection id="search" step={3} title="Being sure that something is not there">
        <Prose className="mb-6">
          <p>
            When <TextLink to="/algorithms/binary-search">binary search</TextLink> returns −1 it claims something about every item,
            after looking at only a few. The invariant is why you can believe it. Here the target is {MISSING}, which is not in the
            list. Teal bars are proved smaller than it, and the bars in the field's blue are proved larger:
          </p>
        </Prose>
        <ArrayVisualizer label={`Binary search for ${MISSING} with its invariant, step by step`} timeline={SEARCH} code={{ source: SEARCH_SOURCE, lang: "typescript", label: "binary-search.ts" }} />
        <Callout kind="note" className="mt-6">
          An invariant says nothing about whether the loop ends. For that, find a whole number that gets smaller every round and
          cannot go below a limit, here the size of the part between <code>lo</code> and <code>hi</code>. It is called a{" "}
          <strong>variant</strong>. Write <code>lo = mid</code> instead of <code>lo = mid + 1</code> and the invariant still holds,
          but the part can stop shrinking, and the loop never ends.
        </Callout>
      </LessonSection>

      <LessonSection id="bug" step={4} title="Catching a bug in the act">
        <Prose className="mb-6">
          <p>
            Invariants also find mistakes. This search looks for the first item that is at least the target, and has one small
            mistake: <code>hi = mid - 1</code> where it should be <code>hi = mid</code>. Check the invariant after every round and
            the bug has nowhere to hide:
          </p>
        </Prose>
        <ArrayVisualizer label="A wrong search breaking its invariant, step by step" timeline={BUGGY} code={{ source: BUGGY_SOURCE, lang: "typescript", label: "first-at-least.ts" }} />
        <Callout kind="tip" className="mt-6">
          With a target of {LUCKY_TARGET}, this same wrong code returns the right answer, so a test with {LUCKY_TARGET} would pass.
          Trying to prove the line right fails at once, before you pick any input: knowing that <code>items[mid]</code> is at least the
          target tells you nothing about <code>items[mid - 1]</code>.
        </Callout>
      </LessonSection>

      <LessonSection id="finding" step={5} title="Finding the invariant">
        <Prose>
          <p>
            Start from the end. Write down what must be true when the loop stops, then weaken it so that it is also true halfway,
            usually by replacing the end of the data with the loop variable. “best is the largest of <em>all</em> items” becomes
            “best is the largest of the first <em>i</em> items”. Many familiar algorithms are one such sentence, and the code is
            whatever keeps it true:
          </p>
        </Prose>
        <div className="mt-6 overflow-x-auto rounded-panel bg-surface shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line">
                {["Loop", "Always true", "So at the end"].map((title) => (
                  <th key={title} scope="col" className="px-4 py-2.5 text-left font-medium text-ink-soft">
                    {title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {EXAMPLES.map(([loop, invariant, end]) => (
                <tr key={loop} className="border-b border-line last:border-0">
                  <th scope="row" className="px-4 py-2.5 text-left align-top font-semibold text-ink">
                    {loop}
                  </th>
                  <td className="px-4 py-2.5 align-top text-ink-soft">{invariant}</td>
                  <td className="px-4 py-2.5 align-top text-ink-soft">{end}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </LessonSection>

      <LessonSection id="using" step={6} title="Using it well">
        <Prose>
          <p>
            Write the invariant as a comment above any loop you had to think about. It tells the next reader why the bounds are what
            they are, which the code alone does not. When it is cheap to check, make it an <code>assert</code>, and let random
            inputs try to break it.
          </p>
          <p>
            Program verifiers such as Dafny and Frama-C go one step further. You write the invariant next to the loop, and the tool
            tries to prove Start, Keep and Finish for every input. The rules it uses are{" "}
            <TextLink to="/formal-verification/hoare-logic">Hoare logic</TextLink>. A sentence that is true but too weak is not enough: “best is one
            of the items” holds on every round and does not say that best is the largest.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
