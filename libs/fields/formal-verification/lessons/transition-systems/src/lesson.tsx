import { Callout, CodeBlock, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { AutomatonVisualizer } from "@cs/visualization";
import { FactTable, PETERSON_PICTURE } from "@cs/formal-verification-shared";
import { BROKEN_SOURCE, PETERSON_SOURCE, SEARCH_SOURCE } from "./source";
import { BROKEN_PICTURE, recordBroken, recordPeterson } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const BROKEN = recordBroken();
const PETERSON = recordPeterson();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Stop a program at any moment and write down everything that decides what it can do next: the values of its variables, and
            the line each thread is on. That note is a <strong>state</strong>. One step of the program leads from one state to
            another, and that is a <strong>transition</strong>.
          </p>
          <p>
            All states together with all transitions, and a mark on the states where it can start, are a{" "}
            <strong>transition system</strong>. It is a map of everything the program can ever do. A run is a walk on that map.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Once a program is a map of states, “can this ever go wrong?” becomes “is there a road from the start to a bad place?”,
          and a computer can answer that by looking.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="broken" step={2} title="Searching a broken lock">
        <Prose className="mb-6">
          <p>
            Two threads share a printer, and a variable <code>busy</code> should keep them apart. The rule is called{" "}
            <strong>mutual exclusion</strong>: never two threads at <code>print()</code>. Read the code first and decide whether you
            trust it. Then watch a <TextLink to="/algorithms/breadth-first-search">breadth-first search</TextLink> visit the states:
          </p>
        </Prose>
        <AutomatonVisualizer
          label="A search through the states of a broken lock, step by step"
          shape={BROKEN_PICTURE}
          timeline={BROKEN}
          code={{ source: BROKEN_SOURCE, lang: "typescript", label: "printer.ts" }}
        />
        <Callout kind="tip" className="mt-6">
          Checking first and acting later is one of the most common concurrency bugs. It also hides in “if the file does not exist,
          create it” and “if the name is free, register it”. The cure is to make the check and the act one step, such as an atomic
          test-and-set or a unique index in the database.
        </Callout>
      </LessonSection>

      <LessonSection id="peterson" step={3} title="A lock with nothing to find">
        <Prose className="mb-6">
          <p>
            In 1981 Gary Peterson published a lock that needs only plain reads and writes. A thread that wants in says so, and then
            lets the <em>other</em> one go first. It is short and hard to be sure about by reading, which makes it a good job for a
            search:
          </p>
        </Prose>
        <AutomatonVisualizer
          label="Every state of Peterson's lock, step by step"
          shape={PETERSON_PICTURE}
          timeline={PETERSON}
          code={{ source: PETERSON_SOURCE, lang: "typescript", label: "peterson.ts" }}
        />
        <Callout kind="note" className="mt-6">
          A claim that is true in every reachable state is an <strong>invariant</strong> of the system, like a{" "}
          <TextLink to="/algorithms/loop-invariants">loop invariant</TextLink> is of a loop. Our map treats “say you want in and give
          away the turn” as one step. On real processors, memory writes can become visible in a different order, and then Peterson's
          lock needs extra instructions (memory barriers) to work. The proof is about the model.
        </Callout>
      </LessonSection>

      <LessonSection id="search" step={4} title="The search is a few lines">
        <Prose className="mb-6">
          <p>
            Both players ran the same code. It needs to know where to start, which moves a state has, and what counts as bad. If it
            finds something bad, the way back to the start is a run that shows the bug, called a <strong>counterexample</strong>:
          </p>
        </Prose>
        <CodeBlock code={SEARCH_SOURCE} lang="typescript" label="find-bad.ts" />
      </LessonSection>

      <LessonSection id="model" step={5} title="What to put in a state">
        <Prose>
          <p>
            The picture of the lock leaves out what gets printed, because it does not affect who is inside. Leaving out what does not
            matter is called <strong>abstraction</strong>, and without it there is no hope, because states multiply:
          </p>
        </Prose>
        <FactTable
          className="mt-6"
          head={["What the state holds", "How many states"]}
          rows={[
            ["Two threads with 3 places each, and a turn", "At most 3 × 3 × 2 = 18, of which 10 can be reached"],
            ["Ten threads with 3 places each", `3¹⁰ = ${(3 ** 10).toLocaleString("en-US")}`],
            ["One 32-bit number", `2³² = ${(2 ** 32).toLocaleString("en-US")}`],
            ["Two 32-bit numbers", "2⁶⁴, over 18 billion billion"],
          ]}
        />
        <Prose className="mt-6">
          <p>
            This growth is the <strong>state explosion problem</strong>, and much of the research on model checking is about living
            with it. <TextLink to="/formal-verification/binary-decision-diagrams">Decision diagrams</TextLink> store huge sets of
            states in little memory, and other methods skip orders that make no difference or keep only a few facts about the
            numbers.
          </p>
          <p>
            Leave out too much and the answer is about a different program. If you leave out a detail that could cause the bug, the
            search cannot find it. If you allow moves the real program cannot make, it may report a bug that is not there.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
