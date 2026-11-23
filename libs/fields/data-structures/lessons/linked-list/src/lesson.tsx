import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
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
            Think of a treasure hunt. Each clue tells you where the next clue is hidden, and the only clue you are given
            at the start is the first one. To reach the fifth clue you follow the first four.
          </p>
          <p>
            A <strong>linked list</strong> works the same way. Every item lives in its own <strong>node</strong>, which
            holds the value and a link to the next node. The list keeps just one thing: <code>head</code>, the first node.
            The last node links to <code>null</code>, which means the end.
          </p>
          <p>
            An array keeps its items side by side, so item 5 is a jump away. A linked list scatters its nodes and ties
            them together with links.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A linked list is nodes joined by links. You reach any node by following the links from the head.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            First <code>find</code> walks from the head to C. Then X is inserted after A, and B is removed. Watch the
            arrows: changing a list means changing links, not moving items.
          </p>
        </Prose>
        <DiagramVisualizer
          label="A linked list: find, insert and remove, step by step"
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript", label: "linked-list.ts" }}
        />
      </LessonSection>

      <LessonSection id="cost" step={3} title="How fast is it?">
        <Prose>
          <ul>
            <li>
              <strong>Insert or remove at a known node: O(1).</strong> Two links change. Nothing is shifted, however long
              the list is. Adding at the head is the simplest case.
            </li>
            <li>
              <strong>Find by position or value: O(n).</strong> You walk from the head, one hop at a time.
            </li>
          </ul>
          <p>That is the opposite of an array, which finds item 5 at once but shifts everything after it to insert.</p>
        </Prose>
        <Callout kind="warn" className="mt-6">
          Removing a node needs the node <em>before</em> it, because that is the one whose link changes. A plain
          linked list cannot go backwards. A <strong>doubly linked list</strong> adds a <code>prev</code> link to each node
          to fix that, at the cost of one more link to keep right.
        </Callout>
      </LessonSection>

      <LessonSection id="when" step={4} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>Queues and stacks.</strong> Add and remove at the ends without shifting anything.
            </li>
            <li>
              <strong>Undo history and browser tabs.</strong> Each state points to the one before (or after) it.
            </li>
            <li>
              <strong>Hash map buckets.</strong> Items that share a bucket are chained as a list.
            </li>
            <li>
              <strong>Memory allocators and LRU caches.</strong> Nodes are moved or unlinked constantly, so cheap
              relinking matters more than fast lookup.
            </li>
          </ul>
        </Prose>
      </LessonSection>
    </>
  );
}
