import { Callout, CodeBlock, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/concurrency-shared";
import { ATOMIC_SOURCE, CACHE_FIXED_SOURCE, CACHE_SOURCE, GUARDED_SOURCE, SEARCH_SOURCE, UNSAFE_SOURCE } from "./source";
import { ATOMIC_SHAPE, recordAtomic, recordLastSeat, recordSearch, SEARCH_SHAPE, UNSAFE_SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const LAST_SEAT = recordLastSeat();
const ATOMIC = recordAtomic();
const LATE = recordSearch(false);
const GUARDED = recordSearch(true);

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            You look into the fridge and there is no milk, so you go out to buy some. While you are in the shop, your flatmate comes
            home, sees no milk and goes to another shop. Now there are two cartons. Nobody made a mistake. You both acted on
            something that was true when you looked, and stopped being true before you were done.
          </p>
          <p>
            That is a <strong>race condition</strong>: the result depends on who gets there first, and some of the orders are wrong.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Look for a gap between reading something and acting on it. If somebody else can change it in that gap, you have a race.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="seat" step={2} title="The last seat, sold twice">
        <Prose className="mb-6">
          <p>Read this function first. It checks for a free seat before it sells one. What could go wrong?</p>
        </Prose>
        <TraceVisualizer label="Two buyers and one free seat, in two orders, step by step" shape={UNSAFE_SHAPE} timeline={LAST_SEAT} code={{ source: UNSAFE_SOURCE, lang: "typescript", label: "buy-seat.ts" }} />
        <Callout kind="note" className="mt-6">
          This shape is called <strong>check-then-act</strong>. It also hides in “if the file is not there, create it” and “if the
          user name is free, register it”. Its sibling is <strong>read-modify-write</strong>, where two counts of a visit become
          one. You can see all orders of that one in{" "}
          <TextLink to="/formal-verification/interleavings">the introduction to formal verification</TextLink>.
        </Callout>
      </LessonSection>

      <LessonSection id="atomic" step={3} title="Close the gap">
        <Prose className="mb-6">
          <p>
            Checking twice does not help, because there is always a gap after the last check. Make the check and the act one step
            that nobody can split. Such a step is called <strong>atomic</strong>:
          </p>
        </Prose>
        <TraceVisualizer label="Two buyers and one atomic update, step by step" shape={ATOMIC_SHAPE} timeline={ATOMIC} code={{ source: ATOMIC_SOURCE, lang: "typescript", label: "buy-seat.ts" }} />
        <Callout kind="tip" className="mt-6">
          One gap is left, of another kind. If the server crashes after the update and before the ticket, the seat is gone and nobody
          has it. Put both statements in one database <strong>transaction</strong>, so that either both happen or neither does.
        </Callout>
      </LessonSection>

      <LessonSection id="late" step={4} title="The answer that comes too late">
        <Prose className="mb-6">
          <p>You do not need two users for a race. One person with a keyboard is enough:</p>
        </Prose>
        <TraceVisualizer label="A search box that shows an old answer, step by step" shape={SEARCH_SHAPE} timeline={LATE} code={{ source: SEARCH_SOURCE, lang: "typescript", label: "search.ts" }} />
        <Prose className="mt-8 mb-6">
          <p>Here you cannot make the wait atomic. But after it you can ask whether your answer is still wanted:</p>
        </Prose>
        <TraceVisualizer label="A search box that ignores old answers, step by step" shape={SEARCH_SHAPE} timeline={GUARDED} code={{ source: GUARDED_SOURCE, lang: "typescript", label: "search.ts" }} />
        <Callout kind="note" className="mt-6">
          An <code>AbortController</code> goes one step further and cancels the old request. In React, the cleanup function of an
          effect is the place for either. Waiting until somebody stops typing (debouncing) makes the race rarer. It does not remove
          it.
        </Callout>
      </LessonSection>

      <LessonSection id="cache" step={5} title="Two callers, one empty cache">
        <Prose>
          <p>This cache should load each user once. Find the gap:</p>
        </Prose>
        <CodeBlock code={CACHE_SOURCE} lang="typescript" label="Loads twice" className="mt-4" />
        <Prose className="mt-6">
          <p>
            The map stays empty until the answer comes, so everyone who asks in the meantime sends a request too. Store the{" "}
            <em>promise</em> instead of the user. Then the check and the act have no <code>await</code> between them, and on one
            thread that makes them atomic:
          </p>
        </Prose>
        <CodeBlock code={CACHE_FIXED_SOURCE} lang="typescript" label="Loads once" className="mt-4" />
      </LessonSection>

      <LessonSection id="fixes" step={6} title="Which fix for which race">
        <FactTable
          head={["Fix", "Use it when", "Example"]}
          rows={[
            ["One atomic step", "The database or the language has it", "UPDATE … WHERE free > 0, or an atomic counter"],
            ["A rule in the database", "Something may exist only once", "A unique index on the user name: the second insert fails"],
            ["A version number", "People edit the same thing for minutes", "Save only if the version is still the one you read"],
            ["No await in the gap", "Everything is in one JavaScript process", "Store the promise, not the value"],
            ["Check again after the wait", "Only the newest answer matters", "The numbered search above"],
            [<TextLink key="lock" to="/concurrency/locks">A lock</TextLink>, "Several steps belong together", "The next lesson"],
          ]}
        />
      </LessonSection>

      <LessonSection id="review" step={7} title="How to find them">
        <Prose>
          <ul>
            <li>
              <strong>Read every <code>await</code> as “and now anything may happen”.</strong> Is a value from before it used after
              it? Can somebody else change that value?
            </li>
            <li>
              <strong>Do not trust a quiet test.</strong> Force the bad order: in a test, make the first answer wait until the second
              one is through.
            </li>
            <li>
              <strong>Ask what happens on a double click</strong>, with two open tabs, and when a request is sent again after a
              timeout.
            </li>
            <li>
              <strong>Do not fix it with a delay.</strong> <code>setTimeout(…, 500)</code> moves the race to a slower day.
            </li>
          </ul>
        </Prose>
        <Callout kind="note" className="mt-6">
          A <strong>data race</strong> is a narrower term: two threads use the same memory at the same time, at least one of them
          writes, and nothing coordinates them. Ordinary JavaScript objects belong to one thread, so they cannot have one. Race
          conditions like those on this page can happen in every language.
        </Callout>
      </LessonSection>
    </>
  );
}
