import { lineOf } from "@cs/automata-shared";
import { createRecorder, labelOf as treeLabel, subtreeIds, treeFrame, type Timeline, type TreeFrame, type TreeShape, type VizMark } from "@cs/visualization";
import { PROGRAM, run, START_ENV, type Value } from "./program";
import { EVALUATE_SOURCE, PARSER_SOURCE } from "./source";
import { astTree, bracketed, evaluate, formatValue, parse, sizeOf, spaced, tokenize, type Expr, type ParseEvent, type Rule } from "./syntax";

const parserLine = (needle: string, nth = 1) => lineOf(PARSER_SOURCE, needle, nth);
const evalLine = (needle: string) => lineOf(EVALUATE_SOURCE, needle);

export const PARSER_LINES = {
  start: parserLine("tokens = source.match"),
  num: parserLine('return { kind: "num"'),
  op: { parseExpr: parserLine("const op = next();", 1), parseTerm: parserLine("const op = next();", 2) },
  bin: { parseExpr: parserLine('left = { kind: "bin"', 1), parseTerm: parserLine('left = { kind: "bin"', 2) },
  open: parserLine('next(); // skip "("'),
  close: parserLine('next(); // skip ")"'),
  end: parserLine("return parseExpr();"),
} as const;

export const EVAL_LINES = {
  start: evalLine("function evaluate"),
  enter: evalLine("const left = evaluate(node.left);"),
  leaf: evalLine('if (node.kind === "num") return node.value;'),
  op: { "+": evalLine('case "+"'), "-": evalLine('case "-"'), "*": evalLine('case "*"'), "/": evalLine("default:") },
} as const;

/** The rule a rule asks for its operands. */
const BELOW: Record<Exclude<Rule, "parseFactor">, Rule> = { parseExpr: "parseTerm", parseTerm: "parseFactor" };

/** Every node of `node`'s subtree, by id. */
const below = (ids: Map<Expr, string>, node: Expr): string[] => (node.kind === "num" ? [ids.get(node)!] : [ids.get(node)!, ...below(ids, node.left), ...below(ids, node.right)]);

/**
 * The recursive descent parser building the AST of `source`, one step per thing it does: read a number, read
 * an operator, enter or leave brackets, join two operands under an operator node.
 *
 * Nodes are hidden until the parser makes them, and keep the place they have in the finished tree.
 * Marks: change = the node just made; accent = the two operands it joins; focus = the left side an operator
 * will join, or what a pair of brackets returns; settled = the finished tree.
 */
export function recordBuild(source: string): Timeline<TreeFrame> {
  const events: ParseEvent[] = [];
  const root = parse(source, (event) => events.push(event));
  const { shape, ids } = astTree(root);
  const tokens = tokenize(source).map((token) => token.text);
  const made = new Set<string>();
  const rec = createRecorder<TreeFrame>();
  const frame = (marks: Record<string, VizMark>) => treeFrame({ marks, hidden: shape.nodes.map((node) => node.id).filter((id) => !made.has(id)) });
  const told = new Set<string>();
  const once = (key: string, text: string) => (told.has(key) ? "" : (told.add(key), ` ${text}`));

  rec.step(
    frame({}),
    `Parse ${spaced(source)}. The text is first cut into tokens: ${tokens.join("  ")}. Then parseExpr asks parseTerm for its first operand, and parseTerm asks parseFactor: each rule gets its operands from the rule below it.`,
    PARSER_LINES.start,
  );

  for (const event of events) {
    switch (event.kind) {
      case "num": {
        const id = ids.get(event.node)!;
        made.add(id);
        rec.step(frame({ [id]: "change" }), `parseFactor reads ${labelFor(event.node)}: a number becomes a leaf, a node with no children.`, PARSER_LINES.num);
        break;
      }
      case "op": {
        const rule = event.rule as Exclude<Rule, "parseFactor">;
        const stopped =
          rule === "parseExpr" && event.left.kind === "bin" && (event.left.op === "*" || event.left.op === "/")
            ? ` parseTerm stopped here, because ${event.op} is not * or /, and returned ${bracketed(event.left)}.`
            : "";
        rec.step(
          frame(Object.fromEntries(below(ids, event.left).map((id) => [id, "focus" as VizMark]))),
          `${rule} has ${bracketed(event.left)} so far and sees ${event.op}.${stopped} It reads the ${event.op} and asks ${BELOW[rule]} for the right side.`,
          PARSER_LINES.op[rule],
        );
        break;
      }
      case "open":
        rec.step(
          frame({}),
          `parseFactor sees (. It skips it and calls parseExpr, starting again from the lowest precedence: whatever is inside the brackets will come back as one operand.`,
          PARSER_LINES.open,
        );
        break;
      case "close":
        rec.step(
          frame(Object.fromEntries(below(ids, event.node).map((id) => [id, "focus" as VizMark]))),
          `The inner parseExpr stops at ), and parseFactor skips it and returns ${bracketed(event.node)} as one operand. The brackets leave no node behind: the shape of the tree already says this part is worked out first.`,
          PARSER_LINES.close,
        );
        break;
      case "bin": {
        const { node, rule } = event;
        const id = ids.get(node)!;
        made.add(id);
        const why =
          rule === "parseTerm"
            ? once("term", `${node.op} is joined inside parseTerm, before parseExpr ever sees it: that is why * and / bind tighter than + and -.`)
            : once("expr", "This node is now the left side of whatever comes next, so a chain like 1 - 2 - 3 groups to the left.");
        rec.step(
          frame({ [id]: "change", [ids.get(node.left)!]: "accent", [ids.get(node.right)!]: "accent" }),
          `${rule} joins ${bracketed(node.left)} and ${bracketed(node.right)} under a new ${node.op} node.${why}`,
          PARSER_LINES.bin[rule as Exclude<Rule, "parseFactor">],
        );
        break;
      }
    }
  }

  rec.step(
    frame(Object.fromEntries(shape.nodes.map((node) => [node.id, "settled" as VizMark]))),
    `parseExpr returns the root, and the tree is done: ${tokens.length} tokens became ${sizeOf(root)} nodes. The root is the operation done last, ${labelFor(root)}, and nothing in the tree is a bracket.`,
    PARSER_LINES.end,
  );
  return rec.done();
}

const labelFor = (node: Expr) => (node.kind === "num" ? String(node.value) : node.op);

/**
 * The tree-walking evaluator on `root`: one step when it enters an operator node, one when a node gets its
 * value. Badges hold the values found so far, and the strip lists nodes in the order they finish (post-order).
 *
 * Marks: focus = the node being entered; change = the value just found; accent = nodes waiting for a child;
 * settled = nodes with a value.
 */
export function recordEvaluate(root: Expr): Timeline<TreeFrame> {
  const { shape, ids } = astTree(root);
  const rec = createRecorder<TreeFrame>();
  const waiting: string[] = [];
  const done: string[] = [];
  const badges: Record<string, string> = {};
  const frame = (current: string | null, mark: VizMark) => {
    const marks: Record<string, VizMark> = {};
    for (const id of done) marks[id] = "settled";
    for (const id of waiting) marks[id] = "accent";
    if (current) marks[current] = mark;
    return treeFrame({ marks, badges: { ...badges }, visited: [...done] });
  };

  rec.step(
    frame(null, "focus"),
    `Evaluate ${bracketed(root)}. evaluate starts at the root, but a node cannot finish before its children do.`,
    EVAL_LINES.start,
  );

  let result = 0;
  evaluate(root, (event) => {
    const id = ids.get(event.node)!;
    const node = event.node;
    if (event.kind === "enter") {
      waiting.push(id);
      if (node.kind === "bin")
        rec.step(frame(id, "focus"), `evaluate(${node.op}) needs both sides first, so it calls evaluate on its left child, ${bracketed(node.left)}, and then on its right child.`, EVAL_LINES.enter);
      return;
    }
    if (waiting.at(-1) === id) waiting.pop();
    done.push(id);
    badges[id] = formatValue(event.value);
    result = event.value;
    if (node.kind === "num") {
      rec.step(frame(id, "change"), `${node.value} is a leaf: a number is its own value.`, EVAL_LINES.leaf);
    } else {
      rec.step(
        frame(id, "change"),
        `Both sides of ${node.op} are known, so it computes ${formatValue(event.left!)} ${node.op} ${formatValue(event.right!)} = ${formatValue(event.value)} and hands it to its parent.`,
        EVAL_LINES.op[node.op],
      );
    }
  });

  rec.step(
    frame(ids.get(root)!, "settled"),
    `The root's value is the answer: ${formatValue(result)}. Every node finished after its children, an order called post-order: ${done.map((id) => treeLabel(shape, id)).join(", ")}.`,
    root.kind === "num" ? EVAL_LINES.leaf : EVAL_LINES.op[root.op],
  );
  return rec.done();
}

/** The AST of the expression, the shape `recordEvaluate` draws. */
export const astShape = (root: Expr): TreeShape => astTree(root).shape;

const show = (value: Value) => (typeof value === "boolean" ? String(value) : formatValue(value));

/**
 * The interpreter running the two-line program: statements and expressions alike are nodes it walks.
 *
 * Marks: focus = the node being entered; change = a value just found or stored; accent = nodes waiting for a
 * child; settled = nodes with a value; dim = the branch that never runs.
 */
export function recordProgram(): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const env: Record<string, number | boolean> = { ...START_ENV };
  const waiting: string[] = [];
  const done: string[] = [];
  const dim: string[] = [];
  const badges: Record<string, string> = {};
  const label = (id: string) => treeLabel(PROGRAM, id);
  const frame = (current: Record<string, VizMark>) => {
    const marks: Record<string, VizMark> = {};
    for (const id of dim) marks[id] = "dim";
    for (const id of done) marks[id] = "settled";
    for (const id of waiting) marks[id] = "accent";
    return treeFrame({ marks: { ...marks, ...current }, badges: { ...badges } });
  };

  rec.step(
    frame({}),
    `The program as a tree. Statements are nodes too: an if node has three children (the condition, the then branch and the else branch), and an = node has two (the name to store into and the value). x starts as ${START_ENV["x"]}.`,
  );

  run(PROGRAM, env, (event) => {
    switch (event.kind) {
      case "enter":
        waiting.push(event.id);
        if (label(event.id) === "if") rec.step(frame({ [event.id]: "focus" }), "Run the if: it works out its condition first, and only then picks one branch.");
        else if (label(event.id) === "=")
          rec.step(frame({ [event.id]: "focus" }), "Run the =: work out the value on its right first. Its left child, y, is a name to store into, not a value to look up.");
        else rec.step(frame({ [event.id]: "focus" }), `${label(event.id)} needs the values of both its children first.`);
        break;
      case "value": {
        if (waiting.at(-1) === event.id) waiting.pop();
        done.push(event.id);
        badges[event.id] = show(event.value);
        const text =
          event.name !== undefined
            ? `${event.name} is a name: look it up. It holds ${show(event.value)}.`
            : PROGRAM.nodes.find((node) => node.id === event.id)!.children.length === 0
              ? `${show(event.value)} is a number: its own value.`
              : `Both children are known: ${label(event.id)} gives ${show(event.value)}.`;
        rec.step(frame({ [event.id]: "change" }), text);
        break;
      }
      case "branch":
        dim.push(...subtreeIds(PROGRAM, event.skipped));
        rec.step(
          frame({ [event.id]: "focus", [event.taken]: "focus" }),
          `The condition is ${event.condition}, so the if runs its ${event.taken === "then" ? "then" : "else"} branch. The other branch is never visited: walking only part of the tree is how if, while and && skip code.`,
        );
        break;
      case "assign":
        waiting.splice(waiting.indexOf(event.id), 1);
        done.push(event.id, PROGRAM.nodes.find((node) => node.id === event.id)!.children[0]!);
        badges[event.id] = `${event.name}=${show(event.value)}`;
        rec.step(frame({ [event.id]: "change" }), `Store ${show(event.value)} in ${event.name}. The = statement is done, and with it the if: ${event.name} is now ${show(event.value)}.`);
        break;
    }
  });

  done.push(...waiting.splice(0));
  rec.step(
    frame({}),
    `That is all an interpreter is: a function per kind of node, calling itself on the children. A compiler walks the same tree, but writes out instructions instead of computing values.`,
  );
  return rec.done();
}
