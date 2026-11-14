import { describe, expect, it } from "vitest";
import {
  branch,
  defineTree,
  depthOf,
  describeNode,
  describeTree,
  heightOf,
  inorder,
  levelorder,
  parentMap,
  pathTo,
  postorder,
  preorder,
  subtreeIds,
  type TreeShape,
} from "./tree-frame";
import { lineOf } from "./source-lines";

const general = defineTree("tree", branch("r", "R", branch("a", "A", branch("c", "C")), branch("b", "B")));
const binary = defineTree("binary-tree", branch("r", "R", branch("a", "A", null, branch("c", "C")), branch("b", "B")));
const labels = (shape: TreeShape, ids: string[]) => ids.map((id) => shape.nodes.find((node) => node.id === id)!.label).join("");

describe("defineTree", () => {
  it("flattens a nested spec with the root first", () => {
    expect(general.nodes.map((node) => node.id)).toEqual(["r", "a", "c", "b"]);
    expect(general.nodes[0]!.children).toEqual(["a", "b"]);
  });

  it("keeps a binary tree's empty left slot, and drops trailing empty slots", () => {
    expect(binary.nodes.find((node) => node.id === "a")!.children).toEqual([null, "c"]);
    expect(binary.nodes.find((node) => node.id === "c")!.children).toEqual([]);
    expect(defineTree("binary-tree", branch("r", "R", branch("a", "A"), null)).nodes[0]!.children).toEqual(["a"]);
  });

  it("rejects duplicate ids, a third child, and empty slots in a general tree", () => {
    expect(() => defineTree("tree", branch("r", "R", branch("r", "R")))).toThrow(/Duplicate/);
    expect(() => defineTree("binary-tree", branch("r", "R", branch("a", "A"), branch("b", "B"), branch("c", "C")))).toThrow(/more than two/);
    expect(() => defineTree("tree", branch("r", "R", null))).toThrow(/empty child slots/);
  });
});

describe("queries", () => {
  it("knows parents, depth, height, subtree and path", () => {
    expect(parentMap(general).get("c")).toBe("a");
    expect(parentMap(general).get("r")).toBeNull();
    expect(depthOf(general, "c")).toBe(2);
    expect(depthOf(general, "r")).toBe(0);
    expect(heightOf(general, "r")).toBe(2);
    expect(heightOf(general, "b")).toBe(0);
    expect(subtreeIds(general, "a")).toEqual(["a", "c"]);
    expect(pathTo(general, "c")).toEqual(["r", "a", "c"]);
  });

  it("walks in the four orders", () => {
    expect(labels(binary, preorder(binary))).toBe("RACB");
    expect(labels(binary, inorder(binary))).toBe("ACRB");
    expect(labels(binary, postorder(binary))).toBe("CABR");
    expect(labels(binary, levelorder(binary))).toBe("RABC");
  });

  it("describes a node", () => {
    expect(describeNode(binary, "a")).toMatchObject({ label: "A", role: "inner", parent: "R", left: null, right: "C", depth: 1, height: 1, size: 2, path: ["R", "A"] });
    expect(describeNode(binary, "r").role).toBe("root");
    expect(describeNode(binary, "b").role).toBe("leaf");
    expect(describeNode(general, "r").children).toEqual(["A", "B"]);
  });

  it("describes the visible tree in words, leaving out hidden nodes", () => {
    expect(describeTree(general)).toBe("A tree with 4 nodes, rooted at R. R has children A and B. A has child C.");
    expect(describeTree(general, ["c", "b"])).toBe("A tree with 2 nodes, rooted at R. R has child A.");
    expect(describeTree(general, ["r", "a", "b", "c"])).toBe("An empty tree.");
  });
});

describe("lineOf", () => {
  it("finds the nth line containing the text, 1-based, and throws when it is missing", () => {
    const source = "a\nfoo()\nb\nfoo()";
    expect(lineOf(source, "foo")).toBe(2);
    expect(lineOf(source, "foo", 2)).toBe(4);
    expect(() => lineOf(source, "bar")).toThrow();
  });
});
