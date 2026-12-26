import { Callout, CodeBlock, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/concurrency-shared";
import queueSource from "./bounded-queue.ts?raw";
import { STOP_SOURCE, USE_SOURCE } from "./source";
import { backlog, PIPE_SHAPE, recordPipeline, SIZE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const BOUNDED = recordPipeline(SIZE);
const UNBOUNDED = recordPipeline(Infinity);

const GROWTH = [
  ["1 second", 1],
  ["1 minute", 60],
  ["1 hour", 3600],
].map(([label, seconds]) => [String(label), backlog(1000, 900, Number(seconds)).toLocaleString("en-US")]);

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            In a restaurant the kitchen puts finished plates on a counter, and waiters carry them off. Cooks and waiters never have to
            meet. If three plates are done at once, they stand on the counter for a moment. If the counter is full, the cook has to
            stop.
          </p>
          <p>
            Programs are full of this shape: one part reads a file and another one saves the rows, a web server accepts videos and a
            worker converts them. The part that makes work is the <strong>producer</strong>, the part that does it is the{" "}
            <strong>consumer</strong>, and the counter between them is a <TextLink to="/data-structures/queue">queue</TextLink>.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A queue evens out short bursts. It cannot help a consumer that is always too slow. Then somebody has to wait, and a limit on
          the queue decides who.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="bounded" step={2} title="A queue that can be full">
        <Prose className="mb-6">
          <p>Here the producer is twice as fast as the consumer. Watch what the limit does to it:</p>
        </Prose>
        <TraceVisualizer label="A fast producer and a queue with room for two, step by step" shape={PIPE_SHAPE} timeline={BOUNDED} code={{ source: queueSource, lang: "typescript", label: "bounded-queue.ts" }} />
        <CodeBlock code={USE_SOURCE} lang="typescript" label="Using it" className="mt-6" />
        <Callout kind="note" className="mt-6">
          The <code>await</code> in front of <code>queue.put</code> is the brake. Leave it out and the producer never stops: the items
          that do not fit pile up as waiting promises instead.
        </Callout>
      </LessonSection>

      <LessonSection id="unbounded" step={3} title="A queue without a limit">
        <Prose className="mb-6">
          <p>A plain array with <code>push</code> and <code>shift</code> is simpler. What is the harm?</p>
        </Prose>
        <TraceVisualizer label="A fast producer and a queue without a limit, step by step" shape={PIPE_SHAPE} timeline={UNBOUNDED} />
        <Prose className="mt-6">
          <p>The consumer does not have to be much slower. Say 1,000 items come in every second and 900 go out:</p>
        </Prose>
        <FactTable className="mt-6" head={["After", "Items waiting"]} rows={GROWTH} />
        <Prose className="mt-6">
          <p>
            Long before the memory is full, everything is late. After an hour a new item waits more than six minutes for its turn, and
            its user has given up. The consumer now works hard on things nobody wants any more.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="full" step={4} title="What to do when it is full">
        <FactTable
          head={["Choice", "Good for", "What it costs"]}
          rows={[
            ["Make the producer wait", "Files, pipelines: a source that can be stopped", "The source gets slower"],
            ["Refuse new items", "Web requests: answer “503, try again later”", "Somebody hears no, but quickly"],
            ["Drop the oldest", "Live positions, video frames, metrics", "Gaps in the data"],
            ["Add consumers", "Work that can be done side by side", "The order is lost, and the database may be next to give in"],
          ]}
        />
        <Callout kind="tip" className="mt-6">
          Put the length of the queue, and the age of its oldest item, on your dashboard. A queue that only grows warns you long before
          the first error.
        </Callout>
      </LessonSection>

      <LessonSection id="many" step={5} title="Several consumers">
        <Prose>
          <p>
            Two consumers can take from the same queue, and each item goes to exactly one of them. That is a{" "}
            <TextLink to="/concurrency/semaphores">worker pool</TextLink> again. Three things change:
          </p>
          <ul>
            <li>
              <strong>Items finish out of order.</strong> Item 2 may be done before item 1. If “create” must come before “delete” for
              the same customer, send all items of one customer to the same consumer.
            </li>
            <li>
              <strong>Stopping takes more care.</strong> A consumer that waits at an empty queue does not know that nothing will come.
              Tell each one:
            </li>
          </ul>
        </Prose>
        <CodeBlock code={STOP_SOURCE} lang="typescript" label="One last item for each consumer" className="mt-4" />
        <Prose className="mt-6">
          <ul>
            <li>
              <strong>A consumer can die.</strong> Queues between servers, such as RabbitMQ or Amazon SQS, hand an item out again when
              nobody has confirmed it. So the same item may arrive twice, and doing it twice must do no harm.
            </li>
          </ul>
        </Prose>
      </LessonSection>

      <LessonSection id="where" step={6} title="You have already used this">
        <Prose>
          <ul>
            <li>
              <strong>Node.js streams</strong>: <code>write()</code> returns <code>false</code> when the buffer is full, and{" "}
              <code>pipeline()</code> does the waiting for you.
            </li>
            <li>
              <strong>Go channels</strong>: <code>make(chan Row, 100)</code> is a bounded queue in the language itself.
            </li>
            <li>
              <strong>Java</strong>: <code>ArrayBlockingQueue</code>, and the queue inside every thread pool.
            </li>
            <li>
              <strong>Your network connection</strong>: TCP tells the sender how much room the receiver has left.
            </li>
          </ul>
        </Prose>
        <Callout kind="note" className="mt-6">
          How is it different from <TextLink to="/design-patterns/pub-sub">Publish-Subscribe</TextLink>? There every subscriber gets a
          copy of each message. Here each item is done once, by one consumer.
        </Callout>
      </LessonSection>
    </>
  );
}
