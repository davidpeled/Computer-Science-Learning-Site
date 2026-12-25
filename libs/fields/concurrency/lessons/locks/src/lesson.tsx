import { Callout, CodeBlock, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/concurrency-shared";
import mutexSource from "./mutex.ts?raw";
import { DATABASE_SOURCE, PER_KEY_SOURCE, SMALL_SOURCE, WHOLE_SOURCE } from "./source";
import { COST_SHAPE, LINE_SHAPE, recordCost, recordLine, recordWithdrawals, SMALL_SHAPE, WHOLE_SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const LINE = recordLine();
const SMALL = recordWithdrawals(false);
const WHOLE = recordWithdrawals(true);
const COST = recordCost();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A small shop has one fitting room and one key. Take the key, go in, come out, hand the key to the next person. Nobody
            needs to know who else is in the shop. The key keeps them apart.
          </p>
          <p>
            A <strong>lock</strong>, also called a <strong>mutex</strong> for “mutual exclusion”, is that key. When some steps belong
            together and nobody may get in between, take the lock before the first step and give it back after the last.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A lock does not protect data. It protects a stretch of code, and only from other code that takes the same lock.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="line" step={2} title="A lock in twenty lines">
        <Prose className="mb-6">
          <p>
            Languages with threads have locks built in. In TypeScript you can write one yourself, and then nothing about it is magic:
            it is a flag and a line of people waiting.
          </p>
        </Prose>
        <TraceVisualizer label="Three callers and one lock, step by step" shape={LINE_SHAPE} timeline={LINE} code={{ source: mutexSource, lang: "typescript", label: "mutex.ts" }} />
        <Callout kind="warn" className="mt-6">
          Always release in a <code>finally</code> block, or use a helper like <code>run</code> that does it for you. If the code in
          between throws and nobody releases, everyone in line waits forever.
        </Callout>
      </LessonSection>

      <LessonSection id="scope" step={3} title="Cover the read, not only the write">
        <Prose className="mb-6">
          <p>The most common mistake with locks is to lock too little. This code locks the write:</p>
        </Prose>
        <TraceVisualizer label="Two withdrawals with a lock around the write only, step by step" shape={SMALL_SHAPE} timeline={SMALL} code={{ source: SMALL_SOURCE, lang: "typescript", label: "withdraw.ts" }} />
        <Prose className="mt-8 mb-6">
          <p>The write depends on what was read, so the read belongs inside too:</p>
        </Prose>
        <TraceVisualizer label="Two withdrawals with a lock around everything, step by step" shape={WHOLE_SHAPE} timeline={WHOLE} code={{ source: WHOLE_SOURCE, lang: "typescript", label: "withdraw.ts" }} />
      </LessonSection>

      <LessonSection id="cost" step={4} title="What a lock costs">
        <Prose className="mb-6">
          <p>A lock makes people wait. That is its job, so make sure that only those wait who have to:</p>
        </Prose>
        <TraceVisualizer label="One lock for all payments and then one per account, step by step" shape={COST_SHAPE} timeline={COST} />
        <CodeBlock code={PER_KEY_SOURCE} lang="typescript" label="One lock per account" className="mt-6" />
        <Prose className="mt-6">
          <ul>
            <li>
              <strong>Hold it briefly.</strong> Do not call a slow service or wait for a person while you hold a lock.
            </li>
            <li>
              <strong>Lock the thing, not the world.</strong> But the smaller the locks, the more often you need two at once, and that
              is how you get a <TextLink to="/concurrency/deadlock">deadlock</TextLink>.
            </li>
            <li>
              <strong>Clean up.</strong> The map above grows with every account. In a long-running program, remove locks that nobody
              uses.
            </li>
            <li>
              <strong>Many readers, few writers?</strong> A <strong>read-write lock</strong> lets any number of readers in together,
              and a writer only alone.
            </li>
          </ul>
        </Prose>
      </LessonSection>

      <LessonSection id="servers" step={5} title="More than one server">
        <Prose>
          <p>
            Our <code>Mutex</code> lives in the memory of one process. Start a second server and it has a lock of its own, which knows
            nothing about the first. The lock has to live where the data lives. A database can lock the row for you:
          </p>
        </Prose>
        <CodeBlock code={DATABASE_SOURCE} lang="typescript" label="The database holds the lock" className="mt-4" />
        <Prose className="mt-6">
          <p>
            The lock ends with the transaction, even when your server crashes. Locks kept in other services, such as Redis, usually
            end after a time limit instead. Then a slow owner may still be working when the next one gets in, so do not let the money
            depend on such a lock alone.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="when" step={6} title="Do you need a lock at all?">
        <FactTable
          head={["Situation", "Better than a lock"]}
          rows={[
            ["One number goes up or down", "One atomic update: SET n = n + 1"],
            ["Something may exist only once", "A unique index"],
            ["The data never changes", "Nothing. What nobody writes, everybody may read"],
            ["One process, no await in between", "Nothing, in JavaScript. With threads you do need one"],
            ["One worker could do all the changes", <TextLink key="queue" to="/concurrency/producer-consumer">A queue</TextLink>],
          ]}
        />
        <Callout kind="tip" className="mt-6">
          When you do use one, write down what it protects, right next to it: “<code>lock</code> guards <code>balance</code>”. A lock
          works only if everybody who touches the data takes it.
        </Callout>
      </LessonSection>
    </>
  );
}
