import { createRecorder, type Timeline } from "@cs/visualization";
import { lineOf } from "@cs/data-structures-shared";
import { branch, defineTree, depthOf, heightOf, isLeaf, nodeMap, pathTo, subtreeIds, treeFrame, type TreeFrame } from "@cs/data-structures-shared";
import { SOURCE } from "./source";

/** A small project folder: the tree everyone has already used. */
export const SHAPE = defineTree(
  "tree",
  branch(
    "root",
    "/",
    branch("src", "src", branch("app", "app"), branch("ui", "ui", branch("button", "button")), branch("lib", "lib")),
    branch("docs", "docs", branch("guide", "guide")),
    branch("tests", "tests"),
  ),
);

/** The page you are reading is a tree too: the nesting of its HTML. */
export const PAGE = defineTree(
  "tree",
  branch(
    "html",
    "html",
    branch("head", "head", branch("title", "title")),
    branch("body", "body", branch("h1", "h1"), branch("ul", "ul", branch("li1", "li"), branch("li2", "li"))),
  ),
);

/** Line numbers in the lesson's SOURCE excerpt, looked up by text. */
export const LINES = {
  root: lineOf(SOURCE, "const root"),
  rootKids: [lineOf(SOURCE, "const src"), lineOf(SOURCE, "const docs"), lineOf(SOURCE, "root.add(new TreeNode(\"tests\"))")],
  srcKids: [lineOf(SOURCE, "src.add(new TreeNode(\"app\"))"), lineOf(SOURCE, "const ui"), lineOf(SOURCE, "src.add(new TreeNode(\"lib\"))")],
  deepKids: [lineOf(SOURCE, "ui.add"), lineOf(SOURCE, "docs.add")],
  isLeaf: [lineOf(SOURCE, "isLeaf(): boolean"), lineOf(SOURCE, "this.children.length === 0")],
  height: [lineOf(SOURCE, "height(): number"), lineOf(SOURCE, "return 1 + Math.max")],
  children: lineOf(SOURCE, "children: TreeNode<T>[]"),
} as const;

const ids = SHAPE.nodes.map((node) => node.id);
const without = (...keep: string[]) => ids.filter((id) => !keep.includes(id));
const each = <T>(list: readonly string[], value: T): Record<string, T> => Object.fromEntries(list.map((id) => [id, value]));
const label = (id: string) => nodeMap(SHAPE).get(id)!.label;

/**
 * The folder tree, built one level at a time and then described: parent and children, leaves,
 * subtree, depth, height and the single path to a node.
 */
export function record(): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const leaves = SHAPE.nodes.filter(isLeaf).map((node) => node.id);
  const srcTree = subtreeIds(SHAPE, "src");

  rec.step(
    treeFrame({ hidden: without("root"), marks: { root: "accent" } }),
    'Every tree starts with one node, the root. Here it is "/", the top folder of a project. Nothing sits above it.',
    [LINES.root, LINES.children],
  );
  rec.step(
    treeFrame({ hidden: without("root", "src", "docs", "tests"), marks: { src: "change", docs: "change", tests: "change" } }),
    "add() hangs three children under the root: src, docs and tests. The root is their parent, and because they share it they are siblings.",
    LINES.rootKids,
  );
  rec.step(
    treeFrame({ hidden: without("root", "src", "docs", "tests", "app", "ui", "lib"), marks: { app: "change", ui: "change", lib: "change" } }),
    "Any node can have children of its own. src gets app, ui and lib, so src is a parent too. Branches can keep going, as deep as you like.",
    LINES.srcKids,
  );
  rec.step(treeFrame({ marks: { button: "change", guide: "change" } }), "ui gets button and docs gets guide. That is the whole folder tree: nine nodes, and each one except the root has exactly one parent.", LINES.deepKids);

  rec.step(
    treeFrame({ marks: { src: "focus", app: "accent", ui: "accent", lib: "accent" } }),
    "src is the parent of app, ui and lib. They are its children, and siblings of each other. The line between a parent and a child is called an edge.",
    LINES.srcKids,
  );
  rec.step(
    treeFrame({ marks: each(leaves, "settled"), badges: each(leaves, "leaf") }),
    "A node with no children is a leaf: app, button, lib, guide and tests. isLeaf() just checks for an empty children list. Everything else is an inner node.",
    LINES.isLeaf,
  );
  rec.step(
    treeFrame({ marks: { ...each(ids, "dim"), ...each(srcTree, "accent") } }),
    "A node together with everything below it is a subtree. src's subtree is a smaller tree of its own: it has a root, children and leaves. That is why trees suit recursion.",
    LINES.children,
  );
  rec.step(
    treeFrame({ badges: Object.fromEntries(ids.map((id) => [id, String(depthOf(SHAPE, id))])) }),
    "Depth is how many steps down from the root a node is: the root is 0, its children are 1, button is 3. Each number under a node is its depth.",
    LINES.children,
  );
  rec.step(
    treeFrame({
      marks: each(pathTo(SHAPE, "button"), "accent"),
      badges: Object.fromEntries(ids.map((id) => [id, String(heightOf(SHAPE, id))])),
    }),
    "Height is the other direction: the longest way down to a leaf. A leaf is 0, ui is 1, src is 2. The height of the root, 3, is the height of the whole tree. height() computes it with recursion.",
    LINES.height,
  );
  rec.step(
    treeFrame({ marks: each(pathTo(SHAPE, "guide"), "change") }),
    `There is exactly one path from the root to any node: ${pathTo(SHAPE, "guide").map(label).join(" → ")}. That is how a file path works, and why a tree never has two ways to get to the same place.`,
    LINES.deepKids,
  );

  return rec.done();
}
