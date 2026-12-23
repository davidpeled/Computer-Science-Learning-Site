import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { AutomatonVisualizer, TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/formal-verification-shared";
import { LOCKED_SOURCE, UNSAFE_SOURCE } from "./source";
import { LOCKED_PICTURE, ORDER_TABLE, recordEveryOrder, recordLocked, recordOrders, UNSAFE_PICTURE } from "./timeline";
import { orders } from "./visits";

/** Recorded once when the lesson module loads, not on every render. */
const ORDERS = recordOrders();
const EVERY_ORDER = recordEveryOrder();
const WITH_LOCK = recordLocked();

const GROWTH = [2, 5, 10, 20].map((steps) => [String(steps), orders(steps).toLocaleString("en-US")]);

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A test runs your program once, on one input, and looks at what comes out. If it passes, you know about that run. You
            still know nothing for certain about the others, and there are usually more of them than you could ever try.
          </p>
          <p>
            <strong>Formal verification</strong> asks for more: a <em>proof</em> that every run does what it should. It needs two
            things written down exactly, the program and the rule it must follow (its <strong>specification</strong>). Then
            either a person and a tool prove the rule, or a machine checks every possible run.
          </p>
          <p>
            Nowhere is the gap between testing and proving easier to see than in <strong>concurrency</strong>, where parts of a
            program run at the same time. So we start there.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A test shows that one run is right. Verification shows that no run is wrong.</KeyIdea>
      </LessonSection>

      <LessonSection id="race" step={2} title="A bug that hides from tests">
        <Prose className="mb-6">
          <p>
            This function counts visits. It reads the number, adds one, and writes it back. Two requests run it at the same time.
            They share one database, and each <code>await</code> is a moment when the other request may get a turn:
          </p>
        </Prose>
        <TraceVisualizer
          label="Two requests counting a visit, in two different orders, step by step"
          shape={ORDER_TABLE}
          timeline={ORDERS}
          code={{ source: UNSAFE_SOURCE, lang: "typescript", label: "count-visit.ts" }}
        />
        <Callout kind="note" className="mt-6">
          An order in which the turns can fall is called an <strong>interleaving</strong>, and a result that depends on it is a{" "}
          <strong>race condition</strong>. Threads that share memory have the same problem. There, even <code>visits++</code> is
          three steps: read, add, write.
        </Callout>
      </LessonSection>

      <LessonSection id="every-order" step={3} title="Every order in one picture">
        <Prose className="mb-6">
          <p>
            You cannot choose the order, so the code has to be right in all of them. Rather than run the program again and again,
            draw every situation it can be in, and every turn that leads from one to the next:
          </p>
        </Prose>
        <AutomatonVisualizer label="Every order of two requests as one graph, step by step" shape={UNSAFE_PICTURE} timeline={EVERY_ORDER} />
        <Callout kind="tip" className="mt-6">
          Different orders often meet in the same state, and from there on they are the same. That is why {UNSAFE_PICTURE.states.length} circles cover
          every order. Such a picture is called a <TextLink to="/formal-verification/transition-systems">transition system</TextLink>, and the next lesson is about it.
        </Callout>
      </LessonSection>

      <LessonSection id="lock" step={4} title="The same check after the fix">
        <Prose className="mb-6">
          <p>
            A <strong>lock</strong> lets one request in at a time. The other one waits until the lock is free. Does that really fix
            it? Draw the picture again and look:
          </p>
        </Prose>
        <AutomatonVisualizer
          label="Every order of two requests that take a lock, step by step"
          shape={LOCKED_PICTURE}
          timeline={WITH_LOCK}
          code={{ source: LOCKED_SOURCE, lang: "typescript", label: "count-visit.ts" }}
        />
        <Callout kind="note" className="mt-6">
          For a counter there is a shorter fix: let the database do it in one step, <code>visits = visits + 1</code>. An operation
          that nothing can interrupt is called <strong>atomic</strong>.
        </Callout>
      </LessonSection>

      <LessonSection id="growth" step={5} title="Why you cannot just try them all">
        <Prose>
          <p>Two requests of two steps have six orders. Give each request more steps, and the number of orders runs away:</p>
        </Prose>
        <FactTable className="mt-6" head={["Steps in each request", "Possible orders"]} rows={GROWTH} />
        <Prose className="mt-6">
          <p>
            At 20 steps each, trying a million orders per second would take more than a day and a half. Real programs have more
            steps, more threads, and inputs too. You need a way to talk about all runs without going through them one by one, and
            there are two.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="two-ways" step={6} title="Two ways to be sure">
        <FactTable
          head={["", "Program proofs", "Model checking"]}
          rows={[
            ["How", "Reason about the code with rules, for every input at once", "Let a machine search every state of a model"],
            ["You provide", "What must hold before and after, and an invariant for each loop", "A model of the system, and the rule"],
            ["You get", "A proof, or a step that cannot be proved", "“The rule holds”, or a run that breaks it"],
            ["Best at", "Data and arithmetic, with no limit on size", "Concurrency, protocols, hardware"],
            ["Hard part", "Finding the invariants", "The number of states"],
            ["Starts at", <TextLink key="hoare" to="/formal-verification/hoare-logic">Hoare logic</TextLink>, <TextLink key="ltl" to="/formal-verification/temporal-logic">Temporal logic</TextLink>],
          ]}
        />
        <Prose className="mt-6">
          <p>
            Both are in daily use. The seL4 operating system kernel and the CompCert C compiler come with machine-checked proofs.
            Amazon engineers have written about checking designs of their storage services with the model checker TLC, and finding
            bugs that needed dozens of steps to show up.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="limits" step={7} title="What a proof does not tell you">
        <Prose>
          <ul>
            <li>
              <strong>It is about the rule you wrote.</strong> A sort that always returns an empty list satisfies “the output is in
              order”. If the specification forgets something, so does the proof.
            </li>
            <li>
              <strong>It is about the model.</strong> Our picture assumed that reads and writes happen in one step each and that
              the database never fails. Where the real system differs, the proof says nothing.
            </li>
            <li>
              <strong>It cannot be fully automatic for every program.</strong> No tool can decide every interesting question about
              every program; that is <TextLink to="/automata/rices-theorem">Rice's theorem</TextLink>. So each method gives
              something up: it needs hints from you, limits the kind of model, or sometimes answers “I don't know”.
            </li>
          </ul>
        </Prose>
      </LessonSection>
    </>
  );
}
