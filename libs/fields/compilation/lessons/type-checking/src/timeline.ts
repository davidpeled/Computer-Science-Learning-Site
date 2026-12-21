import { createRecorder, treeFrame, type Timeline, type TreeFrame, type TreeShape, type VizMark } from "@cs/visualization";
import {
  assignmentTree,
  checkTypes,
  defineTrace,
  lineOf,
  nodeLabel,
  parseAssignment,
  postorder,
  type Assignment,
  type BaseType,
  type TraceFrame,
  type TraceShape,
} from "@cs/compilation-shared";
import { runScopes } from "./scopes";
import { CHECK_SOURCE, SCOPE_SOURCE } from "./source";

export interface Example {
  text: string;
  statement: Assignment;
  symbols: Record<string, BaseType>;
  tree: TreeShape;
}

const example = (text: string, symbols: Record<string, BaseType>): Example => {
  const statement = parseAssignment(text);
  return { text, statement, symbols, tree: assignmentTree(statement) };
};

/** The textbook's running example, all three names floats: 60 must be widened. */
export const WIDEN = example("pos = init + rate * 60", { pos: "float", init: "float", rate: "float" });
/** An int that receives a float: the checker must reject it. */
export const NARROW = example("count = total / 2.5", { count: "int", total: "int" });

const line = (needle: string) => lineOf(CHECK_SOURCE, needle);
export const LINES = {
  num: line('return e.text.includes(".")'),
  id: line("return symbols.lookup(e.name)"),
  same: line("if (left === right) return left;"),
  widen: line("widen(left === \"int\""),
  assign: line("const value = typeOf(s.value"),
  narrow: line('if (value === "float" && target === "int")'),
  widenAll: line('if (value === "int" && target === "float")'),
} as const;

/**
 * Checks the statement bottom-up, the way typeOf recurses: one step per node of the expression, children first,
 * with its type as a badge; then the assignment itself.
 *
 * Marks: focus = the node being typed; settled = its typed children; change = an int that gets an inttofloat; the
 * last step marks the target change and the verdict is in the caption when the statement is rejected.
 */
export function recordCheck({ text, statement, symbols }: Example): Timeline<TreeFrame> {
  const { types, error } = checkTypes(statement, symbols);
  const rec = createRecorder<TreeFrame>();
  const badges: Record<string, string> = {};
  const visited: string[] = [];
  const widened = new Set<string>();
  const names = Object.entries(symbols).map(([name, type]) => `${name} is ${type === "int" ? "an int" : "a float"}`);
  rec.step(treeFrame(), `Checking ${text}, where ${names.join(", ")}. The checker computes a type for every node of the tree, children first.`);
  for (const node of postorder(statement.value)) {
    const typed = types.get(node.id)!;
    badges[node.id] = typed.type;
    visited.push(node.id);
    const marks: Record<string, VizMark> = { [node.id]: "focus" };
    let caption: string;
    let codeLine: number;
    if (node.kind === "num") {
      caption = `${node.text} is a literal ${node.text.includes(".") ? "with a fraction: a float" : "without a fraction: an int"}.`;
      codeLine = LINES.num;
    } else if (node.kind === "id") {
      caption = `${node.name} is a name: the symbol table says it is ${typed.type === "int" ? "an int" : "a float"}.`;
      codeLine = LINES.id;
    } else if (node.kind === "bin") {
      const left = types.get(node.left.id)!;
      const right = types.get(node.right.id)!;
      marks[node.left.id] = "settled";
      marks[node.right.id] = "settled";
      if (left.type === right.type) {
        caption = `${nodeLabel(node.left)} ${node.op} ${nodeLabel(node.right)}: both sides are ${left.type}s, so the result is ${left.type === "int" ? "an int" : "a float"}.`;
        codeLine = LINES.same;
      } else {
        const narrow = left.type === "int" ? node.left : node.right;
        widened.add(narrow.id);
        badges[narrow.id] = "int → float";
        marks[narrow.id] = "change";
        caption = `${node.op} gets an int and a float. The machine has no instruction for that, so the checker widens the int side, ${nodeLabel(narrow)}, with inttofloat, and the result is a float.`;
        codeLine = LINES.widen;
      }
    } else {
      caption = `Negation keeps the type: ${typed.type}.`;
      codeLine = LINES.same;
    }
    rec.step(treeFrame({ marks, badges: { ...badges }, visited: [...visited] }), caption, codeLine);
  }
  const target = statement.target;
  const targetType = symbols[target.name]!;
  const valueType = types.get(statement.value.id)!.type;
  badges[target.id] = targetType;
  const marks: Record<string, VizMark> = { [statement.id]: "focus", [target.id]: error ? "change" : "settled", [statement.value.id]: error ? "change" : "settled" };
  rec.step(
    treeFrame({ marks, badges: { ...badges }, visited: [...visited] }),
    error
      ? `The value is a float and ${target.name} is an int. Converting would drop the fraction, and the language does not do that silently: a type error. ${error}`
      : `The value is a ${valueType} and ${target.name} is a ${targetType}: the assignment is well typed. The tree now carries a type on every node and one conversion the programmer never wrote.`,
    error ? LINES.narrow : LINES.assign,
  );
  return rec.done();
}

/* ─────────────────────────────── Scopes ─────────────────────────────── */

export const BLOCKS = "{ int x ; { float x ; x } x }".split(" ");

export const SCOPE_SHAPE: TraceShape = defineTrace({
  stack: { label: "Open blocks", vertical: true },
  input: { label: "Program" },
  output: { label: "Uses" },
});

const scopeLine = (needle: string) => lineOf(SCOPE_SOURCE, needle);

/**
 * Runs the block program and records one step per token that matters: a block opening (a new table on the chain),
 * a declaration (an entry in the innermost table), a use (the lookup, innermost first) and a block closing (its
 * table dropped).
 *
 * Marks: focus = the token read and the table searched; change = an entry just made, a use just resolved; settled =
 * the table the name was found in; dim = tokens read.
 */
export function recordScopes(tokens: string[] = BLOCKS): Timeline<TraceFrame> {
  const rec = createRecorder<TraceFrame>();
  const uses: string[] = [];
  const events = runScopes(tokens);
  rec.step(
    { stack: { cells: [] }, input: { cells: tokens, head: 0 }, output: { lines: [] } },
    `A program with two blocks, both declaring x. Each block gets its own table, chained to the table of the block around it.`,
    scopeLine("class Scope"),
  );
  for (const event of events) {
    const marks: Record<number, VizMark> = Object.fromEntries(Array.from({ length: event.at }, (_, i) => [i, "dim" as VizMark]));
    const span = event.kind === "declare" ? [event.at, event.at + 1, event.at + 2] : [event.at];
    for (const i of span) marks[i] = "focus";
    const cells = event.scopes.map((s) => ({ text: `block ${s.block}`, ...(s.names.length && { note: s.names.map(([n, t]) => `${n}: ${t}`).join(", ") }) }));
    const stackMarks: Record<number, VizMark> = {};
    let caption: string;
    let codeLine: number;
    if (event.kind === "open") {
      stackMarks[cells.length - 1] = "change";
      caption = `{ opens block ${event.scopes.at(-1)!.block}: push a new, empty table${cells.length > 1 ? `, whose outer table is block ${event.scopes.at(-2)!.block}'s` : ""}.`;
      codeLine = scopeLine("constructor(readonly outer");
    } else if (event.kind === "close") {
      caption = `} closes the block: its table is dropped, and every name declared in it with it.`;
      codeLine = scopeLine("constructor(readonly outer");
    } else if (event.kind === "declare") {
      stackMarks[cells.length - 1] = "change";
      caption = `${event.type} ${event.name} ; declares ${event.name} in the innermost table, block ${event.scopes.at(-1)!.block}.${cells.length > 1 && event.scopes.slice(0, -1).some((s) => s.names.some(([n]) => n === event.name)) ? ` It hides the ${event.name} of the block outside, without changing it.` : ""}`;
      codeLine = scopeLine("this.names.set(name, type)");
    } else {
      const index = event.scopes.findIndex((s) => s.block === event.found);
      for (let i = cells.length - 1; i > index; i--) stackMarks[i] = "focus";
      if (index >= 0) stackMarks[index] = "settled";
      uses.push(event.found ? `${event.name} → ${event.type}, from block ${event.found}` : `${event.name} → not declared`);
      caption = event.found
        ? `A use of ${event.name}: look in the innermost table first, then outwards. ${event.name} is found in block ${event.found}, so here it is ${event.type === "int" ? "an int" : "a float"}.`
        : `A use of ${event.name}, but no table on the chain has it: ${event.name} is not declared.`;
      codeLine = scopeLine("if (type) return type");
    }
    rec.step(
      {
        action: { text: event.kind === "use" ? `look up ${event.name}` : event.kind === "declare" ? `declare ${event.name}: ${event.type}` : event.kind === "open" ? "open a block" : "close the block", mark: event.kind === "use" ? "focus" : "change" },
        stack: { cells, marks: stackMarks },
        input: { cells: tokens, head: span.at(-1)! + 1, marks },
        output: { lines: [...uses], ...(event.kind === "use" && { marks: { [uses.length - 1]: "change" } }) },
      },
      caption,
      codeLine,
    );
  }
  rec.step(
    { stack: { cells: [] }, input: { cells: tokens, head: tokens.length, marks: Object.fromEntries(tokens.map((_, i) => [i, "dim" as VizMark])) }, output: { lines: [...uses], marks: Object.fromEntries(uses.map((_, i) => [i, "settled" as VizMark])) }, verdict: events.every((e) => e.kind !== "use" || e.found) ? { holds: true, text: "Every use found its declaration" } : { holds: false, text: "A name is used but not declared" } },
    `The same name meant a float inside and an int outside. The chain of tables is what makes the innermost declaration win, and what makes a name disappear at the end of its block.`,
  );
  return rec.done();
}
