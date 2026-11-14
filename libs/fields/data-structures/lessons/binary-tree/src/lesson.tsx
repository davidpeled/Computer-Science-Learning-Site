import { useState } from "react";
import { Callout, KeyIdea, LessonSection, Prose, Segmented } from "@cs/design-system";
import { Stage } from "@cs/visualization";
import { TreePlayground } from "@cs/data-structures-shared";
import { treeFrame, type TraversalOrder } from "@cs/data-structures-shared";
import { TreeViewStatic } from "@cs/data-structures-shared";
import { TreeVisualizer } from "@cs/data-structures-shared";
import { EXPRESSION_SOURCE, SOURCES } from "./source";
import { EXPRESSION, HEIGHTS, LOPSIDED, ORDERS, recordExpression, SHAPE, SPARSE, TIMELINES } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const EXPRESSION_TIMELINE = recordExpression();
const ORDER_OPTIONS = ORDERS.map(({ value, label }) => ({ value, label }));

export default function Lesson() {
  const [order, setOrder] = useState<TraversalOrder>("preorder");
  const name = ORDERS.find((entry) => entry.value === order)!.name;

  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A general tree lets a node have any number of children. A <strong>binary tree</strong> makes one strict rule:
            every node has <strong>at most two</strong> children, and they are not interchangeable. One is the{" "}
            <strong>left</strong> child, the other the <strong>right</strong>. A node may have both, only one, or neither.
          </p>
          <p>
            That rule makes the code small. A node holds a value and two pointers, and each pointer is either another node
            or <code>null</code> for &ldquo;nothing on this side&rdquo;. Every node is the root of a{" "}
            <strong>left subtree</strong> and a <strong>right subtree</strong>, and each of those is a binary tree too. A
            tree is defined in terms of smaller trees, which is why almost every operation on one is recursive.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A binary tree is a node with a left tree and a right tree, either of which can be empty.</KeyIdea>
      </LessonSection>

      <LessonSection id="shape" step={2} title="Shape matters">
        <Prose>
          <p>
            The same seven nodes can be arranged very differently. On the left every level is full. On the right every node
            has only a right child, so the &ldquo;tree&rdquo; is really a list that leans over. The <strong>height</strong>{" "}
            (steps from the root to the deepest leaf) is what the cost of most operations depends on.
          </p>
        </Prose>
        <div className="mt-6 grid items-start gap-4 sm:grid-cols-2">
          {[
            { shape: SHAPE, title: "Balanced", note: `7 nodes, height ${HEIGHTS.balanced}` },
            { shape: LOPSIDED, title: "Lopsided", note: `7 nodes, height ${HEIGHTS.lopsided}` },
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
        <Prose className="mt-6">
          <p>
            Names you will hear: a <strong>perfect</strong> tree has every level full (the left one: 1, 2, 4 nodes). A{" "}
            <strong>full</strong> tree has nodes with either zero or two children, never one. A <strong>complete</strong>{" "}
            tree is full on every level except maybe the last, which fills from the left. Complete trees are special
            because they fit in a plain array, which is how a heap works.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch it walk">
        <Prose>
          <p>
            To use every value in a tree you <strong>traverse</strong> it: visit each node exactly once. There is no single
            &ldquo;next&rdquo; node like in a list, so there are several sensible orders. Pick one and step through it. The
            three depth-first orders differ only in <em>when</em> the node is visited compared with its two subtrees, and
            that is one line moved in the code.
          </p>
        </Prose>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Segmented options={ORDER_OPTIONS} value={order} onValueChange={setOrder} aria-label="Traversal order" />
          <p className="text-xs text-ink-soft">Amber: just arrived. Coral: visited now. Teal: visited before. Indigo: still waiting.</p>
        </div>
        <div className="mt-4">
          <TreeVisualizer
            key={order}
            shape={SHAPE}
            strip="Visited"
            label={`A binary tree walked in ${name}, step by step`}
            timeline={TIMELINES[order]}
            code={{ source: SOURCES[order], lang: "typescript" }}
          />
        </div>
      </LessonSection>

      <LessonSection id="example" step={4} title="A real example: an expression">
        <Prose>
          <p>
            Compilers and calculators turn <code>(2 + 3) * (8 - 4)</code> into a binary tree: numbers are the leaves and
            each operator has a left and a right operand. The brackets disappear, because the shape already says what goes
            together. Evaluating it is a post-order walk: an operator can only be worked out once both its children are.
          </p>
        </Prose>
        <div className="mt-6">
          <TreeVisualizer
            shape={EXPRESSION}
            strip="Post-order"
            label="Evaluating (2 + 3) * (8 - 4) as an expression tree, step by step"
            timeline={EXPRESSION_TIMELINE}
            code={{ source: EXPRESSION_SOURCE, lang: "typescript" }}
          />
        </div>
      </LessonSection>

      <LessonSection id="try" step={5} title="Try it yourself">
        <Prose>
          <p>
            Click any node of this tree. Some nodes have only one child, and the gap shows <em>which side</em> is missing:
            <code> C</code> has a right child but no left one. Work out its in-order position, then check the depth and
            height.
          </p>
        </Prose>
        <div className="mt-6">
          <TreePlayground shape={SPARSE} initial="e" />
        </div>
      </LessonSection>

      <LessonSection id="cost" step={6} title="How fast is it?">
        <Prose>
          <p>
            Every traversal visits each node once, so walking the whole tree is <strong>O(n)</strong>. The recursive ones
            also keep one call open per level, so they use memory proportional to the <strong>height</strong>: about{" "}
            <code>log₂ n</code> for a balanced tree, and as much as <code>n</code> for a lopsided one. Level-order instead
            holds a queue as wide as the widest row.
          </p>
          <p>
            Going from the root to one node costs its depth. In a balanced tree that is tiny: a million nodes fit in about
            twenty levels. But a plain binary tree says nothing about where a value is, so finding one still means looking
            everywhere. Giving the left and right sides a rule is what makes a <em>binary search tree</em> fast.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="when" step={7} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>Search trees.</strong> Sorted sets and maps (<code>TreeMap</code>, <code>std::map</code>) keep smaller
              values on the left and larger on the right.
            </li>
            <li>
              <strong>Heaps.</strong> A priority queue is a complete binary tree stored in an array.
            </li>
            <li>
              <strong>Expression trees and parsers.</strong> A compiler turns source code into a tree before it runs it.
            </li>
            <li>
              <strong>Compression.</strong> Huffman coding builds a binary tree where the path to a leaf, left or right at
              each step, is that symbol&rsquo;s code.
            </li>
            <li>
              <strong>Decision trees.</strong> Each node asks a yes or no question and the answer picks a side.
            </li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Walking a tree with recursion is the shortest way to write it, but a very deep, lopsided tree can overflow the
          call stack. The level-order version has no recursion, and the depth-first ones can use an explicit stack.
        </Callout>
      </LessonSection>
    </>
  );
}
