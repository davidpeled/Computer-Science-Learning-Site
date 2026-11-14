import { Callout, KeyIdea, LessonSection, Prose } from "@/design-system";
import { LinearPlayground } from "../../components/linear-playground";
import { LinearVisualizer } from "../../visuals/linear-visualizer";
import { SOURCE } from "./source";
import { record } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Think of people waiting at a counter. A newcomer goes to the <em>back</em> of the line. The person at the{" "}
            <em>front</em> is served first and leaves. Nobody cuts in, and nobody is served out of turn.
          </p>
          <p>
            That is a <strong>queue</strong>. <code>enqueue</code> adds an item at the back, <code>dequeue</code> removes
            the item at the front, and <code>peek</code> looks at who is next without serving them.
          </p>
          <p>
            Whoever has waited longest goes first. People call that <strong>FIFO</strong>: first in, first out. It is the
            mirror image of a stack, where the newest item goes first.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A queue adds at the back and removes from the front: the first item in is the first item out.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            People walk in from the right and join the back. The one at the front is served at the counter on the left
            and leaves, and everyone behind steps forward. Follow person <code>A</code>: first to arrive, first to leave.
          </p>
        </Prose>
        <LinearVisualizer
          kind="queue"
          label="A queue of people at a counter, step by step"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript" }}
        />
      </LessonSection>

      <LessonSection id="try" step={3} title="Try it yourself">
        <Prose>
          <p>
            Let a few people in with <code>enqueue()</code>, then serve them with <code>dequeue()</code>. They leave in
            the order they arrived. Try <code>dequeue()</code> on an empty line as well: nobody is there, so it returns{" "}
            <code>undefined</code>.
          </p>
        </Prose>
        <div className="mt-6">
          <LinearPlayground kind="queue" labels={["A", "B", "C", "D", "E", "F", "G", "H"]} />
        </div>
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            Adding at the back and serving at the front are both <strong>O(1)</strong> in a well-built queue, however long
            the line is. The two ends are the only places anything happens.
          </p>
        </Prose>
        <Callout kind="warn" className="mt-6">
          The code above uses an array, and <code>shift()</code> moves every remaining item one place forward, so it is
          O(n). That is fine for a short line. For a long one, real queues keep a pointer to the front (a linked list or a
          ring buffer) so nothing needs to move.
        </Callout>
      </LessonSection>

      <LessonSection id="when" step={5} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>Task and job queues.</strong> Print jobs, emails to send and background work are handled in the order
              they arrived.
            </li>
            <li>
              <strong>Message queues.</strong> A service puts messages at the back, and another one reads them from the
              front, so a slow reader never loses a message.
            </li>
            <li>
              <strong>Breadth-first search.</strong> Visiting a graph level by level means exploring the nodes found first
              before the ones found later.
            </li>
            <li>
              <strong>Buffers.</strong> Keystrokes, network packets and video frames wait in a queue until something is
              ready for them.
            </li>
          </ul>
        </Prose>
      </LessonSection>
    </>
  );
}
