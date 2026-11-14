/** The code shown beside the visualization. The timeline finds its lines by text (see `lineOf`). */
export const SOURCE = `class TreeNode<T> {
  children: TreeNode<T>[] = [];

  constructor(public value: T) {}

  add(child: TreeNode<T>): TreeNode<T> {
    this.children.push(child);
    return child;
  }

  isLeaf(): boolean {
    return this.children.length === 0;
  }

  height(): number {
    if (this.isLeaf()) return 0;
    return 1 + Math.max(...this.children.map((c) => c.height()));
  }
}

const root = new TreeNode("/");
const src = root.add(new TreeNode("src"));
const docs = root.add(new TreeNode("docs"));
root.add(new TreeNode("tests"));
src.add(new TreeNode("app"));
const ui = src.add(new TreeNode("ui"));
src.add(new TreeNode("lib"));
ui.add(new TreeNode("button"));
docs.add(new TreeNode("guide"));`;
