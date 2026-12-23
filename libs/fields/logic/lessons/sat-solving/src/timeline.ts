import { branch, createRecorder, defineTree, treeFrame, type Timeline, type TreeFrame, type TreeShape, type TreeSpec, type VizMark } from "@cs/visualization";
import { defineTruthTable, lineOf, showAssignment, tf, truthCellKey, truthTableFrame, type Assignment, type TruthCell, type TruthTableFrame, type TruthTableShape } from "@cs/logic-shared";
import { isFalse, isTrue, nameOf, showClause, solve, valueOf, variablesIn, type Clause, type DpllEvent } from "./dpll";
import { DPLL_SOURCE } from "./source";

const line = (needle: string) => lineOf(DPLL_SOURCE, needle);
export const DPLL_LINES = {
  start: line("function solve"),
  conflict: line("return null; // conflict"),
  forced: [line("const unit = findUnit"), line("env[nameOf(unit)]")],
  guess: line("// guess true"),
  other: line("// it failed"),
  solved: line("if (!name) return env"),
} as const;

/* ───────────────────────── The clauses as a table ──────────────────── */

/** One row per clause, one column per variable; a cell holds the clause's literal. The first row holds the values so far. */
export function clauseTable(clauses: readonly Clause[]): TruthTableShape {
  return defineTruthTable([{ id: "row", label: "Clause", input: true }, ...variablesIn(clauses).map((name) => ({ id: name, label: name }))], clauses.length + 1, "Status");
}

/**
 * DPLL on a set of clauses. Every step is an event of `solve`.
 *
 * Marks: in the first row, change = a value just set; on literals, settled = true and dim = false; on rows,
 * focus = the clause that forces a value, change = a clause with every literal false. The status says it in words.
 */
export function recordDpll(clauses: readonly Clause[]): Timeline<TruthTableFrame> {
  const shape = clauseTable(clauses);
  const names = variablesIn(clauses);
  const rec = createRecorder<TruthTableFrame>();

  const frame = (env: Assignment, set?: string, active?: { clause: number; mark: VizMark; note: string }, verdict?: TruthTableFrame["verdict"]): TruthTableFrame => {
    const values: TruthCell[][] = [["values", ...names.map((name) => env[name] ?? null)]];
    const cellMarks: Record<string, VizMark> = {};
    const rowMarks: Record<number, VizMark> = {};
    const notes: Record<number, string> = {};
    if (set) cellMarks[truthCellKey(0, set)] = "change";
    clauses.forEach((clause, index) => {
      const row = index + 1;
      values.push([`C${row}`, ...names.map((name) => clause.find((literal) => nameOf(literal) === name) ?? null)]);
      const open = clause.filter((literal) => valueOf(literal, env) === undefined).length;
      for (const literal of clause) {
        const value = valueOf(literal, env);
        if (value !== undefined) cellMarks[truthCellKey(row, nameOf(literal))] = value ? "settled" : "dim";
      }
      if (isTrue(clause, env)) notes[row] = "true";
      else if (isFalse(clause, env)) notes[row] = "false";
      else notes[row] = `${open} open`;
    });
    if (active) {
      rowMarks[active.clause + 1] = active.mark;
      notes[active.clause + 1] = active.note;
    }
    return truthTableFrame(shape, { values, cellMarks, rowMarks, notes, ...(verdict && { verdict }) });
  };

  rec.step(
    frame({}),
    `${clauses.length} clauses, one per row, and each needs at least one true literal. With ${names.length} variables there are ${2 ** names.length} assignments to try. The solver starts with no values at all.`,
    DPLL_LINES.start,
  );

  let guesses = 0;
  let forced = 0;
  const found = solve(clauses, (event) => {
    const { env } = event;
    switch (event.kind) {
      case "guess":
        guesses++;
        rec.step(
          frame(env, event.name),
          event.second
            ? `Back up to the guess ${event.name} = T and drop everything that followed from it. It cannot be right, so ${event.name} = F.`
            : `${guesses === 1 ? "Every clause still has two literals open, so nothing is forced" : "Nothing is forced"}. Guess: ${event.name} = T.`,
          event.second ? DPLL_LINES.other : DPLL_LINES.guess,
        );
        return;
      case "forced": {
        const clause = clauses[event.clause]!;
        forced++;
        rec.step(
          frame(env, event.name, { clause: event.clause, mark: "focus", note: `forces ${event.name} = ${tf(event.value)}` }),
          `C${event.clause + 1} is ${showClause(clause)}. Only one of its literals can still be true, so there is no choice: ${event.name} = ${tf(event.value)}.${forced === 1 ? " This is unit propagation." : ""}`,
          DPLL_LINES.forced,
        );
        return;
      }
      case "conflict":
        rec.step(
          frame(env, undefined, { clause: event.clause, mark: "change", note: "conflict" }),
          `C${event.clause + 1} is ${showClause(clauses[event.clause]!)}, and every literal in it is now false. A conflict: no way of filling in the rest can help, so stop here.`,
          DPLL_LINES.conflict,
        );
        return;
      case "solved":
        rec.step(
          frame(env, undefined, undefined, { holds: true, text: "Satisfiable" }),
          `Every clause has a true literal: ${showAssignment(env, names)}. The solver guessed one variable, and everything else was forced. Checking the answer is easy: read each row once.`,
          DPLL_LINES.solved,
        );
    }
  });
  if (!found) rec.step(frame({}, undefined, undefined, { holds: false, text: "Unsatisfiable" }), "Both values of the first guess failed, so no assignment works.", DPLL_LINES.other);
  return rec.done();
}

/* ───────────────────────────── The search tree ─────────────────────── */

export interface SearchNode {
  id: string;
  parent: string;
  name: string;
  value: boolean;
  /** The clause that forced it, or null for a guess. */
  forcedBy: number | null;
  /** The clause that is false here, or null. */
  conflict: number | null;
  children: SearchNode[];
}

/** The search as a tree: a guess branches, a forced value continues its branch, a conflict ends it. In the order visited. */
export function searchNodes(clauses: readonly Clause[]): SearchNode[] {
  const events: DpllEvent[] = [];
  solve(clauses, (event) => events.push(event));
  const nodes: SearchNode[] = [];
  let current = "start";
  const guessedFrom = new Map<string, string>(); // where the open guess on a variable was made
  for (const event of events) {
    if (event.kind === "solved") continue;
    if (event.kind === "conflict") {
      nodes.find((node) => node.id === current)!.conflict = event.clause;
      continue;
    }
    let parent = current;
    if (event.kind === "guess") {
      if (event.second) parent = guessedFrom.get(event.name)!;
      else guessedFrom.set(event.name, current);
    }
    const node: SearchNode = { id: `n${nodes.length + 1}`, parent, name: event.name, value: event.value, forcedBy: event.kind === "forced" ? event.clause : null, conflict: null, children: [] };
    nodes.push(node);
    nodes.find((other) => other.id === parent)?.children.push(node);
    current = node.id;
  }
  return nodes;
}

export function searchTree(nodes: readonly SearchNode[]): TreeShape {
  const spec = (node: SearchNode): TreeSpec => branch(node.id, `${node.name}=${tf(node.value)}`, ...node.children.map(spec));
  return defineTree("tree", branch("start", "start", ...nodes.filter((node) => node.parent === "start").map(spec)));
}

/**
 * The whole search on clauses that cannot be satisfied, one value at a time.
 *
 * Marks: focus = the value just set; settled = a value on a branch that is still open; change = a conflict;
 * dim = a part of the tree whose every branch has failed.
 */
export function recordSearch(clauses: readonly Clause[]): Timeline<TreeFrame> {
  const nodes = searchNodes(clauses);
  const rec = createRecorder<TreeFrame>();
  const hidden = new Set(nodes.map((node) => node.id));
  const badges: Record<string, string> = {};
  const failed = new Set<string>();
  const marks = (current?: string, mark: VizMark = "focus"): Record<string, VizMark> => ({
    start: "settled",
    ...Object.fromEntries(nodes.filter((node) => !hidden.has(node.id)).map((node) => [node.id, node.conflict !== null ? "change" : failed.has(node.id) ? "dim" : "settled"] as [string, VizMark])),
    ...(current && { [current]: mark }),
  });

  rec.step(
    treeFrame({ marks: marks(), hidden: [...hidden] }),
    `${clauses.length} clauses over ${variablesIn(clauses).join(", ")}. No clause has a single literal, so nothing is forced yet.`,
    DPLL_LINES.start,
  );

  for (const node of nodes) {
    hidden.delete(node.id);
    const value = `${node.name} = ${tf(node.value)}`;
    const how = node.forcedBy === null ? (node.value ? `Guess ${value}.` : `The guess ${node.name} = T failed, so try ${value}.`) : `C${node.forcedBy + 1}, ${showClause(clauses[node.forcedBy]!)}, forces ${value}.`;
    badges[node.id] = node.conflict !== null ? "✗" : node.forcedBy === null ? "guess" : "forced";
    if (node.conflict === null) {
      rec.step(treeFrame({ marks: marks(node.id), badges: { ...badges }, hidden: [...hidden] }), how, node.forcedBy === null ? (node.value ? DPLL_LINES.guess : DPLL_LINES.other) : DPLL_LINES.forced);
      continue;
    }
    // A node has failed once every child it will get has failed; a guess needs both values.
    failed.add(node.id);
    for (let up = nodes.find((other) => other.id === node.parent); up; up = nodes.find((other) => other.id === up!.parent)) {
      if (up.children.some((child) => hidden.has(child.id) || !failed.has(child.id))) break;
      failed.add(up.id);
    }
    rec.step(
      treeFrame({ marks: marks(node.id, "change"), badges: { ...badges }, hidden: [...hidden] }),
      `${how} Now C${node.conflict + 1}, ${showClause(clauses[node.conflict]!)}, is false. This branch is dead.`,
      DPLL_LINES.conflict,
    );
  }

  const conflicts = nodes.filter((node) => node.conflict !== null).length;
  rec.step(
    treeFrame({ marks: { ...marks(), start: "change" }, badges: { ...badges, start: "UNSAT" }, hidden: [] }),
    `Every branch ends in a conflict, so no assignment works: the clauses are unsatisfiable. ${conflicts} dead branches stand in for all ${2 ** variablesIn(clauses).length} rows of the truth table, and together they are a proof.`,
    DPLL_LINES.other,
  );
  return rec.done();
}
