import { Callout, KeyIdea, LessonSection, Prose } from "@/design-system";
import { TreePlayground } from "../../components/tree-playground";
import { TreeVisualizer } from "../../visuals/tree-visualizer";
import { SOURCE } from "./source";
import { PAGE, record, SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TIMELINE = record();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Open the folders on your computer. A project folder holds <code>src</code> and <code>docs</code>,{" "}
            <code>src</code> holds more folders, and those hold files. Nothing links back upward or sideways: every item
            lives in exactly one place, inside one parent.
          </p>
          <p>
            That shape is a <strong>tree</strong>: a set of <strong>nodes</strong> joined by{" "}
            <strong>edges</strong>, where one node, the <strong>root</strong>, sits at the top and every other node hangs
            below exactly one <strong>parent</strong>. A node can have any number of <strong>children</strong>, and a node
            with none is a <strong>leaf</strong>.
          </p>
          <p>
            It is drawn upside down compared with a real tree: the root at the top, the leaves at the bottom. Lists and
            arrays put things in a line. Trees are for things that <em>contain</em> other things.
          </p>
        </Prose>
        <KeyIdea className="mt-6">A tree is one root with children, each of which is the root of a smaller tree.</KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it work">
        <Prose>
          <p>
            A project folder is built one level at a time, and then taken apart with the words you will meet everywhere:
            parent, child, sibling, leaf, subtree, depth and height. The code is a node that keeps a list of its children.
          </p>
        </Prose>
        <TreeVisualizer shape={SHAPE} label="A project folder as a tree, step by step" timeline={TIMELINE} code={{ source: SOURCE, lang: "typescript" }} />
      </LessonSection>

      <LessonSection id="try" step={3} title="Try it yourself">
        <Prose>
          <p>
            Here is another tree you use every day: the HTML of a web page. Click any node. Its path up to the root and its
            subtree light up, and the numbers show its depth and height. Try the <code>ul</code>: it is an inner node whose
            subtree has three nodes.
          </p>
        </Prose>
        <div className="mt-6">
          <TreePlayground shape={PAGE} initial="ul" />
        </div>
      </LessonSection>

      <LessonSection id="cost" step={4} title="How fast is it?">
        <Prose>
          <p>
            To reach a node you walk down from the root, one edge per step, so the work is the node&rsquo;s{" "}
            <strong>depth</strong>, not the size of the whole tree. A tree with a million nodes can be only a few levels
            deep if each node has many children.
          </p>
          <p>
            Visiting <em>every</em> node is <strong>O(n)</strong>, since each node is seen once. And finding a value that
            could be anywhere means looking at all of them, because a plain tree promises nothing about where things are.
            Trees get fast searching by adding rules about order. The next lesson starts with the simplest shape.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="when" step={5} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>File systems.</strong> Folders inside folders. A path like <code>/docs/guide</code> is the walk from
              the root to a node.
            </li>
            <li>
              <strong>The DOM.</strong> Every element of a web page sits inside one parent. CSS selectors and{" "}
              <code>querySelector</code> walk this tree, and React builds a tree of components on top of it.
            </li>
            <li>
              <strong>Org charts and categories.</strong> Every employee has one manager. A shop&rsquo;s menu nests
              departments inside departments.
            </li>
            <li>
              <strong>JSON and config files.</strong> Objects inside objects are a tree, with values as the leaves.
            </li>
            <li>
              <strong>Comment threads.</strong> A reply belongs to exactly one comment, however deep the thread goes.
            </li>
          </ul>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Most real trees are held as nodes that point to their children, like the code above. The tree is never copied
          into a table: the structure <em>is</em> the pointers.
        </Callout>
      </LessonSection>
    </>
  );
}
