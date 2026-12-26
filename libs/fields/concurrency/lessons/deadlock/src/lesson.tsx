import { Callout, CodeBlock, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { AutomatonVisualizer, DiagramVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/concurrency-shared";
import { ORDERED_SOURCE, RETRY_SOURCE, SELF_SOURCE, UNSAFE_SOURCE } from "./source";
import { CIRCLE_PICTURE, ORDERED_PICTURE, recordCircle, recordEverySituation, recordOrdered } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const CIRCLE = recordCircle();
const EVERY = recordEverySituation();
const ORDERED = recordOrdered();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Two children want to draw. One has grabbed the pencil, the other one the paper. Each says: “I will give you mine when I am
            done.” Nobody is being unreasonable, and nobody will ever draw anything.
          </p>
          <p>
            Programs do this with <TextLink to="/concurrency/locks">locks</TextLink>. As soon as somebody needs two at the same time,
            it can happen that each holds one and waits for the other. That is a <strong>deadlock</strong>.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A deadlock is a circle of waiting. Break the circle anywhere, and it cannot happen.</KeyIdea>
      </LessonSection>

      <LessonSection id="circle" step={2} title="Two transfers that never end">
        <Prose className="mb-6">
          <p>
            This function locks both accounts before it moves money, which is the right thing to do. Yet these two calls can stop each
            other for good:
          </p>
        </Prose>
        <DiagramVisualizer label="Two transfers that wait for each other, step by step" timeline={CIRCLE} code={{ source: UNSAFE_SOURCE, lang: "typescript", label: "transfer.ts" }} />
        <Callout kind="note" className="mt-6">
          A picture of who waits for whom is a <strong>wait-for graph</strong>. Databases keep one and look for circles in it.
        </Callout>
      </LessonSection>

      <LessonSection id="every" step={3} title="Why your tests did not find it">
        <Prose className="mb-6">
          <p>Draw every situation the two transfers can be in, and the trap is easy to see. So is the reason why you rarely fall into it:</p>
        </Prose>
        <AutomatonVisualizer label="Every situation of two transfers that lock the sender first, step by step" shape={CIRCLE_PICTURE} timeline={EVERY} code={{ source: UNSAFE_SOURCE, lang: "typescript", label: "transfer.ts" }} />
      </LessonSection>

      <LessonSection id="order" step={4} title="The fix: everyone in the same order">
        <Prose className="mb-6">
          <p>
            Give all locks an order, by id, by name, by anything that does not change, and always take them in that order. The circle
            needs somebody who holds a later lock and waits for an earlier one, and now there is no such person:
          </p>
        </Prose>
        <AutomatonVisualizer label="Every situation when both lock in the same order, step by step" shape={ORDERED_PICTURE} timeline={ORDERED} code={{ source: ORDERED_SOURCE, lang: "typescript", label: "transfer.ts" }} />
        <Callout kind="tip" className="mt-6">
          It works for any number of locks and any number of callers. The famous puzzle of the <strong>dining philosophers</strong>,
          five people around a table with one fork between each two, has the same cure: number the forks, and always pick up the lower
          number first.
        </Callout>
      </LessonSection>

      <LessonSection id="four" step={5} title="Four things it needs">
        <Prose>
          <p>A deadlock needs all four of these at once. Take away any one of them:</p>
        </Prose>
        <FactTable
          className="mt-6"
          head={["It needs", "Which means", "Take it away"]}
          rows={[
            ["Mutual exclusion", "Only one can have the thing", "Use one atomic update, or data that never changes"],
            ["Hold and wait", "You keep one while you wait for another", "Take everything in one step, or one lock for both"],
            ["No preemption", "Nobody can take it away from you", "Give up after a time limit, let go of everything, try again"],
            ["Circular wait", "The waiting goes in a circle", "The same order for everyone. This is usually the easiest"],
          ]}
        />
      </LessonSection>

      <LessonSection id="yourself" step={6} title="Waiting for yourself">
        <Prose>
          <p>One lock and one caller are enough. Here a function that holds the lock calls another one that wants it:</p>
        </Prose>
        <CodeBlock code={SELF_SOURCE} lang="typescript" label="Never ends" className="mt-4" />
        <Prose className="mt-6">
          <p>
            Some languages have locks that let the same owner in twice (<strong>reentrant</strong> locks, such as Java's{" "}
            <code>synchronized</code>). A simpler rule works everywhere: public functions take the lock, and inner functions expect
            that somebody has taken it already.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="databases" step={7} title="In your database">
        <Prose>
          <p>
            Two transactions that update the same rows in a different order deadlock just like our transfers. PostgreSQL and MySQL
            notice the circle, pick one transaction, and cancel it with an error. The other one goes on. For the one that was cancelled
            the right answer is to try again from the start:
          </p>
        </Prose>
        <CodeBlock code={RETRY_SOURCE} lang="typescript" label="Try again, at a random moment" className="mt-4" />
        <Callout kind="warn" className="mt-6">
          Without the random pause, two callers can cancel and retry in step with each other forever. They are busy and get nowhere,
          like two people in a corridor who keep stepping aside to the same side. That is a <strong>livelock</strong>. And when one
          caller is always passed over while others go ahead, it is <strong>starvation</strong>. A line that serves people in order
          prevents that. See <TextLink to="/formal-verification/safety-and-liveness">safety and liveness</TextLink>.
        </Callout>
      </LessonSection>

      <LessonSection id="signs" step={8} title="How to recognize one">
        <Prose>
          <ul>
            <li>Requests hang and never fail, while the processor has nothing to do.</li>
            <li>It happens under load, and a restart “fixes” it.</li>
            <li>
              With threads, a <strong>thread dump</strong> shows two of them waiting, each for a lock that the other one holds. In
              TypeScript there is no such tool, so log when you wait for a lock and when you get it.
            </li>
          </ul>
        </Prose>
      </LessonSection>
    </>
  );
}
