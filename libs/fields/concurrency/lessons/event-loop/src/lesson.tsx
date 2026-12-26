import { Callout, CodeBlock, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/concurrency-shared";
import { AWAIT_SOURCE, BLOCKING_SOURCE, ONE_BY_ONE_SOURCE, ORDER_SOURCE, TOGETHER_SOURCE, YIELDING_SOURCE } from "./source";
import { AWAIT_SHAPE, ORDER_SHAPE, PLAN_SHAPE, recordAwait, recordOrder, recordPlans } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const ORDER = recordOrder();
const AWAIT = recordAwait();
const PLANS = recordPlans();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A small café has one waiter. A guest orders soup, and the waiter does not stand in the kitchen until it is cooked. They
            hand in the order, serve the next table, and come back when the bell rings. One person looks after ten tables, because
            most of the work is waiting and somebody else does it.
          </p>
          <p>
            JavaScript works like that waiter. Your code runs on <strong>one thread</strong>, so only one line of it runs at any
            moment. Timers, files and the network do their waiting outside. When something is ready, its callback gets in line, and
            the <strong>event loop</strong> takes the next one as soon as the thread is free.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Code runs until it is finished or reaches an <code>await</code>. Nobody can interrupt it in between, and nobody else gets a
          turn until then.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="order" step={2} title="Who goes first">
        <Prose className="mb-6">
          <p>There are two lines, not one, and that explains most surprises. What does this program print?</p>
        </Prose>
        <TraceVisualizer label="The event loop choosing what runs next, step by step" shape={ORDER_SHAPE} timeline={ORDER} code={{ source: ORDER_SOURCE, lang: "typescript", label: "order.ts" }} />
        <Callout kind="note" className="mt-6">
          Promise callbacks, and the code after an <code>await</code> whose promise is done, are <strong>microtasks</strong>. Timers,
          clicks and messages are <strong>tasks</strong>. A browser also draws the page between tasks, so a chain of microtasks
          without an end freezes it just like an endless loop does.
        </Callout>
      </LessonSection>

      <LessonSection id="await" step={3} title="What await really does">
        <Prose className="mb-6">
          <p>
            <code>await</code> looks like “stop here and wait”. For the function that is true. For the thread it means the opposite:
            put this function aside and do something else.
          </p>
        </Prose>
        <TraceVisualizer label="Two async functions taking turns on one thread, step by step" shape={AWAIT_SHAPE} timeline={AWAIT} code={{ source: AWAIT_SOURCE, lang: "typescript", label: "load.ts" }} />
        <Callout kind="warn" className="mt-6">
          While a function is put aside, anybody may change the data it was working with. That is where{" "}
          <TextLink to="/concurrency/race-conditions">race conditions</TextLink> come from, and the next lesson is about them.
        </Callout>
      </LessonSection>

      <LessonSection id="together" step={4} title="One by one, or together">
        <Prose className="mb-6">
          <p>A request starts when you call the function, not when you await it. So where you put the awaits decides how long the user waits:</p>
        </Prose>
        <TraceVisualizer label="Three requests awaited one by one and then together, step by step" shape={PLAN_SHAPE} timeline={PLANS} />
        <div className="mt-6 grid gap-4">
          <CodeBlock code={ONE_BY_ONE_SOURCE} lang="typescript" label="One by one" />
          <CodeBlock code={TOGETHER_SOURCE} lang="typescript" label="Together" />
        </div>
        <FactTable
          className="mt-6"
          head={["Wait with", "It finishes when", "If one fails"]}
          rows={[
            ["Promise.all", "All have succeeded", "It fails at once, and the others go on unheard"],
            ["Promise.allSettled", "All are done, either way", "You get a list that says which ones failed"],
            ["Promise.any", "The first one succeeds", "It goes on, and fails only when all of them fail"],
            ["Promise.race", "The first one is done, either way", "If the first one done is a failure, so is the race"],
          ]}
        />
        <Callout kind="tip" className="mt-6">
          Together is not always better. A thousand requests at once can bring down the server you are asking. A{" "}
          <TextLink to="/concurrency/semaphores">semaphore</TextLink> sets a limit.
        </Callout>
      </LessonSection>

      <LessonSection id="blocking" step={5} title="When nobody gets a turn">
        <Prose>
          <p>
            The waiter's trick fails when the waiter has to cook. Work that keeps the thread busy, such as a long loop or parsing a
            huge file, holds everybody up. In a browser the page freezes. On a server, every user waits for one user's request.
          </p>
        </Prose>
        <CodeBlock code={BLOCKING_SOURCE} lang="typescript" label="The page freezes" className="mt-4" />
        <Prose className="mt-6">
          <p>
            Making the function <code>async</code> changes nothing by itself, because without an <code>await</code> that really waits
            it never leaves the stack. You can cut the work into pieces and let others in between:
          </p>
        </Prose>
        <CodeBlock code={YIELDING_SOURCE} lang="typescript" label="Others get a turn" className="mt-4" />
        <Prose className="mt-6">
          <p>
            Or move the work to another thread: a <strong>web worker</strong> in the browser, a <strong>worker thread</strong> in
            Node.js. It then really runs at the same time, on another processor core.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="others" step={6} title="Other languages">
        <FactTable
          head={["", "Who takes turns", "When can you be interrupted?"]}
          rows={[
            ["JavaScript, Python asyncio", "Functions on one thread", "Only at an await"],
            ["Java, C#, C++ threads", "Threads on several cores", "At any moment, even in the middle of count++"],
            ["Go", "Goroutines, spread over several threads", "At nearly any moment"],
          ]}
        />
        <Prose className="mt-6">
          <p>
            Fewer places to be interrupted means fewer places for bugs, but not none. The rest of this section uses TypeScript, and
            each idea works the same way with threads. There you need it more often.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
