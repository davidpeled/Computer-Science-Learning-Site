import ts from "typescript";
import { describe, expect, it } from "vitest";
import { branch, defineTree, type TreeShape } from "@cs/visualization";
import { checkTruthTableFrame } from "@cs/logic-shared";
import { euler, LAST, TREE } from "./lesson-data";
import { COUNT_SOURCE, SUM_SOURCE } from "./source";
import { countAll, recordSum, recordTree, SUM_TABLE } from "./timeline";

const compile = (source: string, name: string, ...args: string[]) => new Function(...args, `${ts.transpile(source, { target: ts.ScriptTarget.ES2022 })}\nreturn ${name};`);
const sumOfOdds = compile(SUM_SOURCE, "sumOfOdds")() as (n: number) => number;

type Tree = { left?: Tree; right?: Tree };
const count = compile(COUNT_SOURCE, "count", "isLeaf")((tree: Tree) => !tree.left) as (tree: Tree) => { leaves: number; inner: number };
const toTree = (shape: TreeShape, id = shape.nodes[0]!.id): Tree => {
  const [left, right] = shape.nodes.find((node) => node.id === id)!.children;
  return left && right ? { left: toTree(shape, left), right: toTree(shape, right) } : {};
};

describe("the sum of odd numbers", () => {
  it("is n², by the code on the page", () => {
    for (let n = 0; n <= 50; n++) expect(sumOfOdds(n)).toBe(n * n);
  });

  it("is what the table shows, with every claim true", () => {
    const steps = recordSum();
    expect(steps).toHaveLength(LAST + 3);
    for (const step of steps) checkTruthTableFrame(SUM_TABLE, step.frame);
    steps.at(-1)!.frame.values.forEach((row, n) => {
      expect(row[2]).toBe(String(sumOfOdds(n)));
      expect(row[4]).toBe(true);
    });
  });
});

describe("leaves and inner nodes", () => {
  it("are counted as the code on the page counts them", () => {
    const lopsided = defineTree("binary-tree", branch("a", "A", branch("b", "B", branch("c", "C"), branch("d", "D")), branch("e", "E")));
    for (const shape of [TREE, lopsided]) {
      const counts = countAll(shape).get(shape.nodes[0]!.id)!;
      expect(counts).toEqual(count(toTree(shape)));
      expect(counts.leaves).toBe(counts.inner + 1);
    }
  });

  it("satisfy the claim at every node, and every node ends proved", () => {
    for (const { leaves, inner } of countAll(TREE).values()) expect(leaves).toBe(inner + 1);
    const steps = recordTree(TREE);
    expect(steps).toHaveLength(TREE.nodes.length + 2);
    expect(Object.values(steps.at(-1)!.frame.marks)).toEqual(TREE.nodes.map(() => "settled"));
    for (const step of steps) for (const badge of Object.values(step.frame.badges)) expect(badge.length).toBeLessThanOrEqual(8);
  });
});

it("n² + n + 41 is prime for n = 0 to 39 and 41 × 41 at 40, as the table of mistakes says", () => {
  const isPrime = (value: number) => Array.from({ length: Math.floor(Math.sqrt(value)) - 1 }, (_, i) => i + 2).every((d) => value % d !== 0);
  for (let n = 0; n < 40; n++) expect(isPrime(euler(n)), String(n)).toBe(true);
  expect(euler(40)).toBe(41 * 41);
});
