import { branch, createRecorder, defineTree, treeFrame, type Timeline, type TreeFrame, type TreeShape, type TreeSpec, type VizMark } from "@cs/visualization";
import { evaluate, lineOf, show, tf, variablesOf, type Assignment, type Formula } from "@cs/logic-shared";
import { GROW_SOURCE } from "./source";

const line = (needle: string) => lineOf(GROW_SOURCE, needle);
export const GROW_LINES = {
  start: line("function grow"),
  dead: line("const dead = formulas.some"),
  keep: line("if (!dead) next.push(env);"),
  level: line("alive = next;"),
} as const;

/** Every variable of `formula` has a value in `env`, so its truth value is known. */
export const decided = (formula: Formula, env: Assignment) => variablesOf(formula).every((name) => name in env);

/** One node of the search: a partial assignment, and the formula that killed it, if one did. */
export interface SearchNode {
  id: string;
  env: Assignment;
  depth: number;
  parent: string | null;
  killer: Formula | null;
}

const idOf = (env: Assignment, depth: number) =>
  depth === 0 ? "root" : Array.from({ length: depth }, (_, i) => (env[`p${i + 1}`] ? "t" : "f")).join("");

/** The search the code does, node by node in the order it looks at them (level by level, T before F). */
export function search(formulas: readonly Formula[], depth: number): SearchNode[] {
  const nodes: SearchNode[] = [{ id: "root", env: {}, depth: 0, parent: null, killer: null }];
  let alive = [nodes[0]!];
  for (let n = 1; n <= depth; n++) {
    const next: SearchNode[] = [];
    for (const partial of alive) {
      for (const value of [true, false]) {
        const env = { ...partial.env, [`p${n}`]: value };
        const killer = formulas.find((f) => decided(f, env) && !evaluate(f, env)) ?? null;
        const node = { id: idOf(env, n), env, depth: n, parent: partial.id, killer };
        nodes.push(node);
        if (!killer) next.push(node);
      }
    }
    alive = next;
  }
  return nodes;
}

const labelOf = (node: SearchNode) => (node.depth === 0 ? "start" : `p${node.depth}=${tf(node.env[`p${node.depth}`]!)}`);

/** The searched part of the tree: dead nodes are leaves, alive nodes have both children. */
export function searchTree(nodes: readonly SearchNode[]): TreeShape {
  const build = (node: SearchNode): TreeSpec => branch(node.id, labelOf(node), ...nodes.filter((child) => child.parent === node.id).map(build));
  return defineTree("tree", build(nodes[0]!));
}

/**
 * The pruned search for an assignment of Σ, one node at a time. Each node appears when the search reaches it.
 *
 * Marks: focus = the node just reached; settled = a partial assignment that breaks no decided formula;
 * change = a dead branch, with the formula that killed it in the caption.
 */
export function recordGrow(formulas: readonly Formula[], depth: number, describe: string): Timeline<TreeFrame> {
  const nodes = search(formulas, depth);
  const rec = createRecorder<TreeFrame>();
  const marks: Record<string, VizMark> = { root: "settled" };
  const badges: Record<string, string> = {};
  const visited: string[] = [];
  const hidden = new Set(nodes.slice(1).map((node) => node.id));
  const frame = (current?: string, mark: VizMark = "focus") =>
    treeFrame({ marks: current ? { ...marks, [current]: mark } : { ...marks }, badges: { ...badges }, visited: [...visited], hidden: [...hidden] });

  rec.step(frame("root"), `Σ is ${describe}. It is infinite, so no truth table can hold it. Search for an assignment instead: give p1, p2, … values one at a time, and drop a branch the moment a formula whose variables all have values is false.`, GROW_LINES.start);

  for (const node of nodes.slice(1)) {
    hidden.delete(node.id);
    const value = `p${node.depth} = ${tf(node.env[`p${node.depth}`]!)}`;
    const upTo = node.depth === 1 ? "p1" : `p1 … p${node.depth}`;
    if (node.killer) {
      marks[node.id] = "change";
      badges[node.id] = "✗";
      rec.step(frame(node.id, "change"), `${value} breaks ${show(node.killer)}: this branch dies, and nothing below it is searched.`, GROW_LINES.dead);
    } else {
      marks[node.id] = "settled";
      visited.push(node.id);
      const levelDone = !nodes.some((other) => other.depth === node.depth && nodes.indexOf(other) > nodes.indexOf(node));
      rec.step(
        frame(node.id, "focus"),
        `${value}: every formula that only uses ${upTo} is still true, so this branch lives.${levelDone ? ` Level ${node.depth} is done, and it still has a live branch: the formulas of Σ that only use ${upTo} are satisfiable together.` : ""}`,
        levelDone ? GROW_LINES.level : GROW_LINES.keep,
      );
    }
  }

  const alive = nodes.filter((node) => node.depth === depth && !node.killer);
  rec.step(
    frame(),
    alive.length > 0
      ? `Every level has a live branch, and it would at every depth: each finite part of Σ is satisfiable. The tree is infinite, but each node has only two children, so König's lemma gives a branch that never dies (here, p1 = ${tf(alive[0]!.env.p1!)}, p2 = ${tf(alive[0]!.env.p2!)}, p3 = ${tf(alive[0]!.env.p3!)} and so on, alternating). That branch is an assignment satisfying all of Σ at once.`
      : `No branch is left at depth ${depth}: a finite part of Σ is already unsatisfiable, and so is Σ.`,
    GROW_LINES.level,
  );
  return rec.done();
}
