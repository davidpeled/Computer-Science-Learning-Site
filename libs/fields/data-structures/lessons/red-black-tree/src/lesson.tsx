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
            A binary search tree is fast only while it stays bushy, and sorted input turns it into a slow chain. An AVL
            tree fixes that by measuring heights and rotating whenever two sides differ by two. A{" "}
            <strong>red-black tree</strong> reaches the same goal with a looser, cheaper rule: it paints every node red
            or black and keeps four promises.
          </p>
          <ol>
            <li>Every node is red or black.</li>
            <li>The root is black.</li>
            <li>A red node never has a red child.</li>
            <li>
              Every path from a node down to an empty spot passes the <strong>same number of black nodes</strong>.
            </li>
          </ol>
          <p>
            Rules 3 and 4 together mean the longest path (black, red, black, red, …) is at most twice the shortest (all
            black). So the tree is never more than about twice as tall as a perfect one.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Count only the black nodes and the tree is perfectly balanced; the reds may stretch a path to at most twice that.
          Inserts mostly repaint, and rotate only a couple of times at most.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it fix itself">
        <Prose>
          <p>
            Insert 10, 20, 30, 15, 25 and then 27. A new node is always red, which never breaks rule 4, so the only thing
            that can go wrong is rule 3: a red node under a red parent. The word under each node is its color.
          </p>
        </Prose>
        <TreeVisualizer
          label="A red-black tree: insert, recolor and rotate, step by step"
          shape={PLACES}
          timeline={TIMELINE}
          code={{ source: SOURCE, lang: "typescript", label: "red-black-tree.ts" }}
        />
      </LessonSection>

      <LessonSection id="cases" step={3} title="The three cases">
        <Prose>
          <p>
            When a red node lands under a red parent, the fix looks at the <strong>uncle</strong>: the parent&rsquo;s
            sibling.
          </p>
          <ul>
            <li>
              <strong>The uncle is red:</strong> paint the parent and uncle black and the grandparent red. No pointers
              change. The grandparent may now clash with its own parent, so the check repeats two levels up.
            </li>
            <li>
              <strong>The uncle is black, and the three nodes form a straight line:</strong> rotate at the grandparent and
              swap the colors of the old parent and grandparent. Done.
            </li>
            <li>
              <strong>The uncle is black, and they form a bend:</strong> rotate at the parent first to straighten it, then
              do the straight-line fix. Done.
            </li>
          </ul>
          <p>Each case has a mirror image when the parent is a right child; the code handles both with one flag.</p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          An empty spot counts as black. That is why the very first clash in the walkthrough, with no uncle at all, is a
          rotation case.
        </Callout>
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            A red-black tree with n keys is at most 2 log₂(n + 1) tall, so search, insert and delete are{" "}
            <strong>O(log n)</strong> in the worst case. An insert recolors up the tree in O(log n) steps but makes at
            most <strong>two rotations</strong>; a delete makes at most three. Each node stores one extra bit, its color.
          </p>
          <p>
            Compared with an <strong>AVL tree</strong>: AVL is stricter, so it is a little shorter and searches a
            little faster, but it can rotate more on deletes and must keep heights up to date. A red-black tree does less
            work per change, which is why Java&rsquo;s <code>TreeMap</code>, C++&rsquo;s <code>std::map</code> and the
            Linux kernel&rsquo;s process scheduler use one.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="when" step={5} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>Standard sorted maps and sets.</strong> <code>TreeMap</code> and <code>TreeSet</code> in Java,{" "}
              <code>std::map</code> and <code>std::set</code> in C++.
            </li>
            <li>
              <strong>Operating systems.</strong> Linux keeps runnable tasks ordered by run time and memory areas ordered
              by address in red-black trees.
            </li>
            <li>
              <strong>Write-heavy ordered indexes.</strong> Anywhere keys change as often as they are read, and the order
              of keys matters.
            </li>
          </ul>
        </Prose>
      </LessonSection>
    </>
  );
}
