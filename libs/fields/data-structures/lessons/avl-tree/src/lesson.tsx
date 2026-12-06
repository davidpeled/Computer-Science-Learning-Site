import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { TreeVisualizer } from "@cs/data-structures-shared";
import { SOURCE } from "./source";
import { PLACES, record } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A binary search tree is fast only while it is bushy. Insert keys that are already sorted, 10, 20, 30, 40, 50,
            and every key goes right of the last one: the tree becomes a chain, and a search walks every node, like a
            list.
          </p>
          <p>
            An <strong>AVL tree</strong> is a binary search tree that refuses to lean. Each node tracks its{" "}
            <strong>balance</strong>: the height of its left side minus the height of its right side. After every insert,
            the walk back up checks each balance, and when one reaches 2 or −2 it fixes that spot with a{" "}
            <strong>rotation</strong>: a small rearrangement of two or three nodes that keeps keys in order but makes the
            subtree shorter.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          At every node, the two sides differ in height by at most one. That keeps the whole tree about log n tall, whatever
          order keys arrive in.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it rebalance">
        <Prose>
          <p>
            Insert 10, 20, 30, 40, 50 and then 35, mostly sorted, the worst order for a plain search tree. The badge under a
            node is its balance. Watch for a −2: that is where the tree rotates.
          </p>
        </Prose>
        <TreeVisualizer
          label="An AVL tree: insert and rotate, step by step"
          shape={PLACES}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript", label: "avl.ts" }}
        />
      </LessonSection>

      <LessonSection id="rotations" step={3} title="The four cases">
        <Prose>
          <p>
            A rotation turns a parent and child around: the child moves up, the parent moves down to its other side, and
            the child's inner subtree changes hands. Keys still read in the same order left to right, so the search-tree
            rule holds. Which rotation to use depends on where the new key went below the unbalanced node:
          </p>
          <ul>
            <li>
              <strong>Right, then right</strong> (a straight line): one left rotation. The same goes for left, then left,
              with a right rotation.
            </li>
            <li>
              <strong>Right, then left</strong> (a bend): first rotate the child right to straighten the line, then
              rotate the node left. Left, then right is the mirror image.
            </li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          After an insert, one fix (a single or a double rotation) at the lowest unbalanced node is always enough: that
          subtree gets back the height it had before the insert, so nothing above it changes.
        </Callout>
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            An AVL tree with n keys is at most about 1.44 log₂ n tall, so search, insert and delete are{" "}
            <strong>O(log n)</strong> in the worst case, not only on average. A rotation changes a few pointers, O(1). The
            price is a height (or balance) per node and a little work on every change.
          </p>
          <p>
            A <strong>red-black tree</strong> makes the same promise with a looser rule, so it rotates less on inserts and
            deletes but can be a little taller. That is why many standard libraries (Java's <code>TreeMap</code>, C++'s{" "}
            <code>std::map</code>) use red-black trees, while AVL trees suit data that is read far more often than it
            changes.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="when" step={5} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>Sorted maps and sets.</strong> Lookups, plus "the next key after x" and range queries, all in
              O(log n).
            </li>
            <li>
              <strong>In-memory indexes.</strong> Databases and file systems keep ordered keys in balanced trees (on disk,
              B-trees, their many-way cousin).
            </li>
            <li>
              <strong>Ordered event queues.</strong> Timers and schedulers that need the earliest item and to remove any
              item.
            </li>
          </ul>
        </Prose>
      </LessonSection>
    </>
  );
}
