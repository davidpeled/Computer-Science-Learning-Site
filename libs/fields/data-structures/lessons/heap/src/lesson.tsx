import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { Stage } from "@cs/visualization";
import { TreeViewStatic, TreeVisualizer } from "@cs/data-structures-shared";
import { SOURCE } from "./source";
import { built, heapFrame, recordPop, recordPush, SLOTS } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const PUSH_TIMELINE = recordPush();
const POP_TIMELINE = recordPop();
const HEAP = built();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            An emergency room does not treat patients in the order they arrive. Whoever is most urgent goes next, and a new
            patient in a bad way can jump straight to the front. That is a <strong>priority queue</strong>: you can add items
            in any order, and taking one out always gives you the most urgent.
          </p>
          <p>
            Keeping the whole list sorted would work, but every arrival would mean shifting everything after it. A{" "}
            <strong>heap</strong> does less. It is a binary tree with one rule: <strong>every parent is smaller than its
            children</strong> (a <em>min-heap</em>; a <em>max-heap</em> flips it). It never says anything about left versus
            right, or about cousins. That loose rule is enough to guarantee the smallest item is at the top, and cheap enough
            to repair after every change.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A heap keeps only one promise: the top is the smallest. Keeping that promise costs one path, not the whole tree.</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="A tree with no pointers">
        <Prose>
          <p>
            A heap is always a <strong>complete</strong> tree: every row is full except the last, which fills from the left.
            That means it can live in a plain array, row by row, with no pointers at all. The item in slot <code>i</code> has
            its children in slots <code>2i + 1</code> and <code>2i + 2</code>, and its parent in <code>(i − 1) ÷ 2</code>,
            rounded down. Here is the heap this lesson builds, with each slot&rsquo;s index under it and the array it is
            really stored as.
          </p>
        </Prose>
        <Stage className="mt-6 flex items-center">
          <TreeViewStatic shape={SLOTS} frame={heapFrame(HEAP)} strip="Array" />
        </Stage>
        <Prose className="mt-6">
          <p>
            Notice the array is not sorted: 9 comes before 8, and 3 sits to the right of 5. It does not need to be. Each parent
            is smaller than its own children, and that is all.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="push" step={3} title="Push: add at the bottom, sift up">
        <Prose>
          <p>
            A new item goes into the next free slot, the end of the array, so the tree stays complete. Then it may be smaller
            than its parent, which breaks the rule. Swap the two and look again, one row higher, until the parent is smaller or
            the item reaches the top. This is called <strong>sifting up</strong>. Watch the last value, 1, climb to the root.
            Coral is the value moving, amber the parent it is compared with, and teal where it comes to rest.
          </p>
        </Prose>
        <div className="mt-6">
          <TreeVisualizer
            shape={SLOTS}
            strip="Array"
            label="Pushing seven values into a min-heap, step by step"
            timeline={PUSH_TIMELINE}
            code={{ source: SOURCE, lang: "typescript" }}
          />
        </div>
      </LessonSection>

      <LessonSection id="pop" step={4} title="Pop: take the top, sift down">
        <Prose>
          <p>
            The smallest item is at the root, so taking it is easy. The trouble is the hole it leaves. Fill it with the{" "}
            <em>last</em> item, which keeps the tree complete, and then let that item sink: compare it with its children, swap
            it with the <strong>smaller</strong> child, and repeat until both children are larger. Swapping with the smaller
            one matters: it becomes the parent of the other, so it must be the smaller of the two.
          </p>
        </Prose>
        <div className="mt-6">
          <TreeVisualizer
            shape={SLOTS}
            strip="Array"
            label="Popping the two smallest values from a min-heap, step by step"
            timeline={POP_TIMELINE}
            code={{ source: SOURCE, lang: "typescript" }}
          />
        </div>
      </LessonSection>

      <LessonSection id="cost" step={5} title="How fast is it?">
        <Prose>
          <p>
            A complete tree of n items is only about <code>log₂ n</code> rows tall, and push and pop each walk one path from
            top to bottom or back, so both are <strong>O(log n)</strong>. A million items need about 20 swaps at most. Looking
            at the smallest item without removing it is <strong>O(1)</strong>: it is <code>items[0]</code>.
          </p>
          <p>
            A sorted array would make taking the smallest O(1) too, but each insert costs O(n) shifting. An unsorted list makes
            inserting O(1) but finding the smallest O(n). The heap sits in between, at log n for both, which is the best deal
            when items keep arriving and leaving. Building a heap from n items at once can even be done in O(n), and popping
            them all out in order is <strong>heapsort</strong>, O(n log n).
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="when" step={6} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>Shortest paths.</strong> Dijkstra&rsquo;s algorithm and A* keep the places to explore in a priority
              queue, ordered by cost.
            </li>
            <li>
              <strong>Schedulers and timers.</strong> The job or timeout due soonest is always at the top.
            </li>
            <li>
              <strong>Top k.</strong> To keep the 10 largest of a million scores, hold a min-heap of 10 and push out its
              smallest whenever a bigger score arrives.
            </li>
            <li>
              <strong>Merging sorted lists.</strong> Put the front of every list in a heap and keep taking the smallest.
            </li>
          </ul>
          <p>
            Most languages ship one: <code>PriorityQueue</code> in Java, <code>heapq</code> in Python,{" "}
            <code>std::priority_queue</code> in C++, <code>container/heap</code> in Go.
          </p>
        </Prose>
        <Callout kind="warn" className="mt-6">
          A heap is not a search structure. Finding an arbitrary item, or changing its priority, means scanning the whole
          array, O(n). If you need that often, keep a map from item to slot beside the heap, or use a balanced search tree.
        </Callout>
      </LessonSection>
    </>
  );
}
