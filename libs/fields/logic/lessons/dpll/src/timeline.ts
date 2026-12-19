import { createRecorder, defineTree, subtreeIds, treeFrame, type Timeline, type TreeFrame, type TreeShape, type TreeSpec, type VizMark } from "@cs/visualization";
import {
  clauseVariables,
  defineTruthTable,
  lineOf,
  literalValue,
  showClause,
  truthCellKey,
  truthTableFrame,
  type Clause,
  type TruthTableFrame,
  type TruthTableShape,
  type TruthVerdict,
} from "@cs/logic-shared";
import { clauseState, solve, type Env, type SolverEvent } from "./solver";
import { DPLL_SOURCE } from "./source";

const line = (needle: string) => lineOf(DPLL_SOURCE, needle);
export const DPLL_LINES = {
  start: line("function dpll"),
  unit: line("// the clause forces it"),
  conflict: line("// conflict"),
  sat: line("// every clause is true"),
  decide: line("const name = order.find"),
  guess: line("return dpll(clauses, order, { ...env, [name]: true })"),
  backtrack: line("// back up, try the other value"),
} as const;

/** One step of the player: the search tree so far, and every clause under the current assignment. */
export interface DpllFrame {
  tree: TreeFrame;
  clauses: TruthTableFrame;
}

export interface DpllRun {
  tree: TreeShape;
  table: TruthTableShape;
  timeline: Timeline<DpllFrame>;
  result: Env | null;
}

const tf = (value: boolean) => (value ? "T" : "F");
const label = (name: string, value: boolean) => `${name}=${tf(value)}`;
const say = (env: Env) => Object.keys(env).sort().map((name) => `${name} = ${tf(env[name]!)}`).join(", ");

/** The clauses as a table: one row per clause, one column per variable, the literal where the clause has one. */
export function clauseTable(clauses: readonly Clause[]): TruthTableShape {
  return defineTruthTable(clauseVariables(clauses).map((name) => ({ id: name, label: name })), clauses.length, "Clause says");
}

/** Every clause under `env`: true literals settled, false ones dim, and a note on what the clause says now. */
function clausesFrame(clauses: readonly Clause[], shape: TruthTableShape, env: Env, rowMarks: Record<number, VizMark> = {}, verdict?: TruthVerdict): TruthTableFrame {
  const names = shape.columns.map((column) => column.id);
  const cellMarks: Record<string, VizMark> = {};
  const notes: Record<number, string> = {};
  const values = clauses.map((clause, r) => {
    const { state, unit } = clauseState(clause, env);
    notes[r] = state === "satisfied" ? "true" : state === "conflict" ? "false: conflict" : state === "unit" ? `forces ${unit!.negated ? "¬" : ""}${unit!.name}` : "open";
    return names.map((name) => {
      const literal = clause.find((l) => l.name === name);
      if (!literal) return null;
      const value = literalValue(literal, env);
      if (value !== undefined) cellMarks[truthCellKey(r, name)] = value ? "settled" : "dim";
      return `${literal.negated ? "¬" : ""}${name}`;
    });
  });
  const columnMarks = Object.fromEntries(names.filter((name) => name in env).map((name) => [name, "accent" as VizMark]));
  return truthTableFrame(shape, { values, cellMarks, rowMarks, notes, columnMarks, ...(verdict ? { verdict } : {}) });
}

/**
 * Runs DPLL on `clauses` and records it: the search tree grows by one node per guess or forced value, and the
 * clause table shows what every clause says under the current values.
 *
 * Tree marks: change = the node just added; accent = the current path (the values that hold now); dim = a
 * branch given up after a conflict; settled = the path to a satisfying assignment. Clause marks: settled = a true
 * literal; dim = a false one; focus = the clause that forced a value; change = a clause that has become false.
 */
export function recordDpll(clauses: readonly Clause[], order: readonly string[]): DpllRun {
  const events: SolverEvent[] = [];
  const result = solve(clauses, order, (event) => events.push(event));

  // Build the whole tree from the run, so nodes keep their places as it grows.
  const specs = new Map<string, TreeSpec>();
  const parent = new Map<string, string>();
  const nodeOf: string[] = [];
  const root: TreeSpec = { id: "root", label: "start", children: [] };
  specs.set("root", root);
  let current = "root";
  const attach: string[] = [];
  let count = 0;
  const add = (under: string, text: string) => {
    const id = `n${count++}`;
    const spec: TreeSpec = { id, label: text, children: [] };
    specs.get(under)!.children.push(spec);
    specs.set(id, spec);
    parent.set(id, under);
    return id;
  };
  const guessed = new Map<string, string>();
  for (const event of events) {
    if (event.kind === "decide") {
      if (event.value) attach[event.depth] = current;
      current = add(attach[event.depth]!, label(event.name, event.value));
      if (event.value) guessed.set(event.name, current);
    } else if (event.kind === "unit") {
      current = add(current, label(event.name, event.value));
    }
    // A backtrack points at the guess it undoes.
    nodeOf.push(event.kind === "backtrack" ? guessed.get(event.name)! : current);
  }
  const tree = defineTree("tree", root);
  const table = clauseTable(clauses);
  const pathTo = (id: string): string[] => (id === "root" ? ["root"] : [...pathTo(parent.get(id)!), id]);

  const rec = createRecorder<DpllFrame>();
  const made = new Set<string>(["root"]);
  const dead = new Set<string>();
  const badges: Record<string, string> = {};
  const treeAt = (id: string, mark: VizMark, finished = false) => {
    const marks: Record<string, VizMark> = {};
    for (const gone of dead) marks[gone] = "dim";
    for (const step of pathTo(id)) marks[step] = finished ? "settled" : "accent";
    marks[id] = mark;
    return treeFrame({ marks, badges: { ...badges }, hidden: tree.nodes.map((node) => node.id).filter((node) => !made.has(node)) });
  };

  rec.step(
    { tree: treeAt("root", "focus"), clauses: clausesFrame(clauses, table, {}) },
    `${clauses.length} clauses over ${table.columns.length} variables: ${2 ** table.columns.length} assignments if we tried them all. DPLL starts with no values at all, and every clause is open.`,
    DPLL_LINES.start,
  );

  let env: Env = {};
  events.forEach((event, index) => {
    const id = nodeOf[index]!;
    env = event.env;
    switch (event.kind) {
      case "decide":
        made.add(id);
        badges[id] = "guess";
        rec.step(
          { tree: treeAt(id, "change"), clauses: clausesFrame(clauses, table, env) },
          event.value
            ? `No clause forces anything, so guess: ${event.name} is the first variable in the order with no value. Try ${event.name} = T first.`
            : `Try the other value, ${event.name} = F. Everything below the first guess was undone, so only the values on the current path hold.`,
          event.value ? DPLL_LINES.guess : DPLL_LINES.backtrack,
        );
        break;
      case "unit": {
        made.add(id);
        badges[id] = `C${event.clause + 1}`;
        rec.step(
          { tree: treeAt(id, "change"), clauses: clausesFrame(clauses, table, env, { [event.clause]: "focus" }) },
          `C${event.clause + 1}, ${showClause(clauses[event.clause]!)}, had one literal left that could still be true, so ${event.name} must be ${tf(event.value)}. No guess needed: this is unit propagation.`,
          DPLL_LINES.unit,
        );
        break;
      }
      case "conflict":
        badges[id] = `✗ C${event.clause + 1}`;
        rec.step(
          { tree: treeAt(id, "change"), clauses: clausesFrame(clauses, table, env, { [event.clause]: "change" }) },
          `Conflict: every literal of C${event.clause + 1}, ${showClause(clauses[event.clause]!)}, is now false. The values on this path cannot all hold, so this branch is a dead end.`,
          DPLL_LINES.conflict,
        );
        break;
      case "backtrack": {
        for (const node of subtreeIds(tree, id)) if (made.has(node)) dead.add(node);
        rec.step(
          { tree: treeAt(parent.get(id)!, "focus"), clauses: clausesFrame(clauses, table, env) },
          `Back up to the guess ${event.name} = T and undo it, with every value it forced. One conflict rules out a whole subtree: all ${2 ** (table.columns.length - Object.keys(env).length - 1)} assignments that start this way.`,
          DPLL_LINES.backtrack,
        );
        break;
      }
      case "sat":
        rec.step(
          { tree: treeAt(id, "settled", true), clauses: clausesFrame(clauses, table, env, {}, { holds: true, text: `Satisfiable: ${say(env)}` }) },
          `Every clause is true, so DPLL stops: ${say(env)} satisfies the formula. It looked at ${made.size - 1} values instead of checking ${2 ** table.columns.length} assignments.`,
          DPLL_LINES.sat,
        );
        break;
    }
  });

  if (!result) {
    // Every branch is given up: the whole tree is out of play.
    for (const node of made) if (node !== "root") dead.add(node);
    rec.step(
      { tree: treeAt("root", "focus"), clauses: clausesFrame(clauses, table, {}, {}, { holds: false, text: "Unsatisfiable: every branch ends in a conflict" }) },
      `Both values of the first guess end in a conflict, so no assignment can make every clause true. Unlike a solution, this answer has nothing to show for itself except the search: it is a proof by trying every case, many at a time.`,
      DPLL_LINES.start,
    );
  }
  return { tree, table, timeline: rec.done(), result };
}
