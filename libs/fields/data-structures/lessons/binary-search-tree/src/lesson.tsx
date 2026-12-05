import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { Stage } from "@cs/visualization";
import { heightOf, treeFrame, TreeViewStatic, TreeVisualizer } from "@cs/data-structures-shared";
import { DELETE_SOURCE, SOURCE } from "./source";
import { BALANCED, recordDelete, recordInsert, recordSearch, SHAPE, SORTED_CHAIN } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SEARCH_TIMELINE = recordSearch();
const INSERT_TIMELINE = recordInsert();
const DELETE_TIMELINE = recordDelete();
const height = (shape: typeof SHAPE) => heightOf(shape, shape.nodes[0]!.id);

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Guessing a number between 1 and 100 takes at most seven questions if every guess is the middle: &ldquo;higher or
            lower?&rdquo; throws away half of what is left. Binary search does that on a sorted array, but a sorted array is
            slow to change: inserting means shifting everything after the new item.
          </p>
          <p>
            A <strong>binary search tree</strong> builds the &ldquo;higher or lower&rdquo; questions into the shape. It is a
            binary tree with one rule at <em>every</em> node: all keys in its <strong>left</strong> subtree are{" "}
            <strong>smaller</strong>, and all keys in its <strong>right</strong> subtree are <strong>larger</strong>. To find a
            key, start at the root and compare: smaller goes left, larger goes right, and each step down rules out a whole
            subtree. Adding a key is the same walk, ending in an empty spot.
          </p>
        </Prose>
        <KeyIdea className="mt-6">Smaller on the left, larger on the right, at every node. Every comparison throws away a whole side.</KeyIdea>
      </LessonSection>

      <LessonSection id="search" step={2} title="Search: one path down">
        <Prose>
          <p>
            Look for 5, then for 9. Blue is the path so far and amber the node being compared. The strip under the tree lists
            the path. A search never backtracks and never looks at a sibling: it reads one node per level.
          </p>
        </Prose>
        <div className="mt-6">
          <TreeVisualizer
            shape={SHAPE}
            strip="Path"
            label="Searching a binary search tree for 5 and for 9, step by step"
            timeline={SEARCH_TIMELINE}
            code={{ source: SOURCE, lang: "typescript" }}
          />
        </div>
      </LessonSection>

      <LessonSection id="insert" step={3} title="Insert: search, then fill the gap">
        <Prose>
          <p>
            Inserting is a search for a key that is not there. Where the search falls off the tree is exactly where the key
            belongs, so it becomes a new leaf and nothing else moves. The strip shows the tree read in order (left, node,
            right): watch each new key land in its sorted place.
          </p>
        </Prose>
        <div className="mt-6">
          <TreeVisualizer
            shape={SHAPE}
            strip="In order"
            label="Inserting nine keys into a binary search tree, step by step"
            timeline={INSERT_TIMELINE}
            code={{ source: SOURCE, lang: "typescript" }}
          />
        </div>
      </LessonSection>

      <LessonSection id="delete" step={4} title="Delete: three cases">
        <Prose>
          <p>
            Removing a key is the only tricky operation, because the hole must not break the rule. A <strong>leaf</strong> is
            just cut off. A node with <strong>one child</strong> is skipped: its parent points straight at that child. A node
            with <strong>two children</strong> borrows a key: its <strong>successor</strong>, the smallest key in its right
            subtree, fits exactly in its place, and the successor&rsquo;s old node is always one of the easy cases.
          </p>
        </Prose>
        <div className="mt-6">
          <TreeVisualizer
            shape={SHAPE}
            strip="In order"
            label="Deleting a leaf, a node with one child and the root from a binary search tree, step by step"
            timeline={DELETE_TIMELINE}
            code={{ source: DELETE_SOURCE, lang: "typescript" }}
          />
        </div>
      </LessonSection>

      <LessonSection id="shape" step={5} title="Order of arrival decides the shape">
        <Prose>
          <p>
            The same seven keys can make very different trees. Inserted as 8, 4, 12, 2, 6, 10, 14, each key splits what is
            left, and the tree is perfectly balanced. Inserted in sorted order, every key is larger than the last, so each
            goes right: the &ldquo;tree&rdquo; is a linked list, and a search may have to walk all of it.
          </p>
        </Prose>
        <div className="mt-6 grid items-start gap-4 sm:grid-cols-2">
          {[
            { shape: BALANCED, title: "Inserted 8, 4, 12, 2, 6, 10, 14", note: `height ${height(BALANCED)}` },
            { shape: SORTED_CHAIN, title: "Inserted in sorted order", note: `height ${height(SORTED_CHAIN)}` },
          ].map(({ shape, title, note }) => (
            <figure key={title} className="flex flex-col gap-2">
              <Stage className="flex items-center p-4 sm:p-4">
                <TreeViewStatic shape={shape} frame={treeFrame()} />
              </Stage>
              <figcaption className="text-sm text-ink-soft">
                <strong className="text-ink">{title}.</strong> {note}.
              </figcaption>
            </figure>
          ))}
        </div>
      </LessonSection>

      <LessonSection id="cost" step={6} title="How fast is it?">
        <Prose>
          <p>
            Search, insert and delete each walk one path from the root, so they cost the <strong>height</strong> of the tree.
            A balanced tree of n keys is about <code>log₂ n</code> tall: a million keys in about 20 levels, so{" "}
            <strong>O(log n)</strong>. A tree that leans to one side can be n tall, and then every operation is{" "}
            <strong>O(n)</strong>, no better than a list. Reading every key in order is an in-order walk, O(n).
          </p>
          <p>
            <strong>Self-balancing</strong> trees fix the worst case. Red-black trees and AVL trees do a few local rotations
            after each insert or delete to keep the height near log n, whatever order keys arrive in.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="when" step={7} title="When to use it">
        <Prose>
          <ul>
            <li>
              <strong>Sorted maps and sets.</strong> Java&rsquo;s <code>TreeMap</code>, C++&rsquo;s <code>std::map</code> and
              Rust&rsquo;s <code>BTreeMap</code> keep keys in order and stay balanced.
            </li>
            <li>
              <strong>Range questions.</strong> &ldquo;All orders between Monday and Friday&rdquo;, the next key after this
              one, the smallest or the largest: a hash map cannot answer these, a search tree can.
            </li>
            <li>
              <strong>Databases.</strong> Indexes use B-trees, a wide cousin with many keys per node, so one disk read rules out
              most of the data.
            </li>
          </ul>
          <p>
            If you only ever look up exact keys and never need order, a <strong>hash map</strong> is simpler and faster on
            average. If you only ever need the smallest, a <strong>heap</strong> is cheaper.
          </p>
        </Prose>
        <Callout kind="warn" className="mt-6">
          A plain binary search tree fed sorted data, such as ids or timestamps, quietly turns into a list. Use a
          self-balancing tree from your standard library rather than a hand-written one, unless you control the order keys
          arrive in.
        </Callout>
      </LessonSection>
    </>
  );
}
