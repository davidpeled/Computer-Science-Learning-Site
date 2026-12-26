import { Callout, CodeBlock, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/concurrency-shared";
import mapLimitSource from "./map-limit.ts?raw";
import semaphoreSource from "./semaphore.ts?raw";
import { FLOOD_SOURCE, USE_SOURCE } from "./source";
import { LIMITS, PERMIT_SHAPE, recordPermits, recordWorkers, WORKER_SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const PERMITS = recordPermits();
const WORKERS = recordWorkers();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A parking garage has 200 places and a counter at the gate. A car drives in and the counter goes down. At zero the gate
            stays shut until a car comes out. The gate does not care which car it is or where it parks. It only counts.
          </p>
          <p>
            A <strong>semaphore</strong> is that counter. It holds a number of <strong>permits</strong>. Take one before you start and
            give it back when you are done. If none are left, wait.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A <TextLink to="/concurrency/locks">lock</TextLink> asks “is anybody inside?”. A semaphore asks “are there too many inside?”.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="flood" step={2} title="Why not all at once?">
        <Prose>
          <p>This line is short and works well in a demo with five addresses:</p>
        </Prose>
        <CodeBlock code={FLOOD_SOURCE} lang="typescript" label="Everything at once" className="mt-4" />
        <Prose className="mt-6">
          <p>
            With 10,000 addresses it opens as many connections as it can get, holds every answer in memory, and the other side starts
            to refuse you with “429 Too Many Requests”. The opposite, one <code>await</code> after another in a loop, is polite and
            slow. What you want is in between.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="watch" step={3} title="Two at a time">
        <TraceVisualizer label="Five downloads with two permits, step by step" shape={PERMIT_SHAPE} timeline={PERMITS} code={{ source: semaphoreSource, lang: "typescript", label: "semaphore.ts" }} />
        <CodeBlock code={USE_SOURCE} lang="typescript" label="Using it" className="mt-6" />
        <Callout kind="note" className="mt-6">
          Compare it with cutting the list into groups of two and waiting for each group. A group is as slow as its slowest member, and
          the other place stays empty until then. A semaphore fills a place as soon as it is free.
        </Callout>
      </LessonSection>

      <LessonSection id="workers" step={4} title="The same thing with workers">
        <TraceVisualizer label="Two workers sharing one list of files, step by step" shape={WORKER_SHAPE} timeline={WORKERS} code={{ source: mapLimitSource, lang: "typescript", label: "map-limit.ts" }} />
        <Prose className="mt-6">
          <p>
            This is a <strong>worker pool</strong>. Thread pools and database connection pools are built on the same idea. The
            difference to a semaphore shows with a long list: here only two promises wait at a time, while{" "}
            <code>urls.map(…)</code> creates one for every item before the first download starts.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="number" step={5} title="Which number?">
        <Prose>
          <p>For our five downloads, a higher limit helps less and less:</p>
        </Prose>
        <FactTable className="mt-6" head={["Limit", "Time", "Most at once"]} rows={LIMITS.map(({ limit, ms, atOnce }) => [String(limit), `${ms} ms`, String(atOnce)])} />
        <Prose className="mt-6">
          <ul>
            <li>
              <strong>Waiting for a network?</strong> Start small, with 5 or 10, and measure. Stop raising the number when it does not
              get faster, or when errors begin.
            </li>
            <li>
              <strong>Heavy computing?</strong> About one per processor core. More only makes them take turns.
            </li>
            <li>
              <strong>Does the other side state a limit?</strong> Then use that, and count all your servers together. A semaphore in
              memory counts only its own process.
            </li>
          </ul>
        </Prose>
        <Callout kind="note" className="mt-6">
          “At most 5 at a time” is not “at most 5 per second”. If each request takes 10 ms, five at a time makes 500 per second. For a
          limit per second you need a <strong>rate limiter</strong>.
        </Callout>
      </LessonSection>

      <LessonSection id="traps" step={6} title="Three traps">
        <Prose>
          <ul>
            <li>
              <strong>A permit that never comes back.</strong> Release in <code>finally</code>. Each forgotten permit makes the garage
              one place smaller, until nothing moves.
            </li>
            <li>
              <strong>Asking for a permit while holding one.</strong> If two jobs hold the two permits and each starts a smaller job
              that needs one too, everybody waits. That is a <TextLink to="/concurrency/deadlock">deadlock</TextLink>.
            </li>
            <li>
              <strong>Using it to protect data.</strong> With 2 permits, two jobs are inside together, so they can still{" "}
              <TextLink to="/concurrency/race-conditions">race</TextLink>. With 1 permit it works like a lock, but anyone may release
              it, not only the one who holds it.
            </li>
          </ul>
        </Prose>
      </LessonSection>
    </>
  );
}
