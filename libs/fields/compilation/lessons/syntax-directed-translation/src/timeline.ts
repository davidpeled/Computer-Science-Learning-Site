import { branch, createRecorder, defineTree, treeFrame, type Timeline, type TreeFrame, type TreeShape, type VizMark } from "@cs/visualization";
import { lineOf, showProduction } from "@cs/compilation-shared";
import { parseTree, postorder, treeShape, type ParseNode } from "./parse-tree";
import { DECL_SOURCE, EVAL_SOURCE } from "./source";

/** The textbook's example 5.3, without the end marker. */
export const EXPRESSION = "3 * 5 + 4";
export const ROOT = parseTree(EXPRESSION);
export const TREE: TreeShape = treeShape(ROOT);

/** A production as the lesson writes it: digit for the grammar's id token. */
export const ruleOf = (node: ParseNode) => showProduction({ head: node.symbol, body: node.children.map((c) => (c.symbol === "id" ? "digit" : c.symbol)) });

/** The semantic rule of each production, as the SDD table on the page writes it. */
export const RULES: Record<string, string> = {
  "E → E + T": "E.val = E₁.val + T.val",
  "E → T": "E.val = T.val",
  "T → T * F": "T.val = T₁.val × F.val",
  "T → F": "T.val = F.val",
  "F → ( E )": "F.val = E.val",
  "F → digit": "F.val = digit.lexval",
};

const evalLine = (rule: string) => lineOf(EVAL_SOURCE, `case "${rule}"`);

/** The value of every interior node, computed by the rules. */
export function values(root: ParseNode): Map<string, number> {
  const out = new Map<string, number>();
  for (const node of postorder(root)) {
    if (!node.children.length) continue;
    const kids = node.children.map((c) => out.get(c.id));
    const rule = ruleOf(node);
    const value =
      rule === "F → digit" ? Number(node.children[0]!.lexeme)
      : rule === "E → E + T" ? kids[0]! + kids[2]!
      : rule === "T → T * F" ? kids[0]! * kids[2]!
      : rule === "F → ( E )" ? kids[1]!
      : kids[0]!;
    out.set(node.id, value);
  }
  return out;
}

/**
 * The annotated parse tree, filled bottom-up: one step per interior node, in postorder, each computing its val from
 * its children's. The badges are the vals.
 *
 * Marks: focus = the node whose rule runs; settled = the children it reads; change = its new badge (the node itself
 * keeps focus); dim = nothing. The strip lists nodes in the order they got their value.
 */
export function recordEvaluation(root: ParseNode = ROOT): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const vals = values(root);
  const badges: Record<string, string> = {};
  const visited: string[] = [];
  rec.step(
    treeFrame({ badges: { ...badges } }),
    `The parse tree of ${EXPRESSION}, as the parser built it. Each node has an attribute val, and each production a rule that computes the val of its head from its children's.`,
  );
  for (const node of postorder(root)) {
    if (!node.children.length) continue;
    const rule = ruleOf(node);
    badges[node.id] = String(vals.get(node.id));
    visited.push(node.id);
    const marks: Record<string, VizMark> = { [node.id]: "focus" };
    for (const child of node.children) marks[child.id] = "settled";
    const used = node.children.filter((c) => vals.has(c.id)).map((c) => vals.get(c.id));
    const how = rule === "F → digit" ? `the digit's lexval, ${badges[node.id]}` : used.length > 1 ? `${used.join(rule.includes("*") ? " × " : " + ")} = ${badges[node.id]}` : `${badges[node.id]}, passed up unchanged`;
    rec.step(treeFrame({ marks, badges: { ...badges }, visited: [...visited] }), `${rule}: ${RULES[rule]}, so ${node.symbol}.val is ${how}.`, evalLine(rule));
  }
  rec.step(
    treeFrame({ marks: { [root.id]: "settled" }, badges: { ...badges }, visited: [...visited] }),
    `The root's val is ${vals.get(root.id)}. Every attribute here is synthesized, computed from the children, so one pass from the leaves up, the order an LR parser reduces in, computes them all.`,
  );
  return rec.done();
}

/* ─────────────── An inherited attribute: float a, b, c ─────────────── */

export const DECLARATION = "float a, b, c";
export const NAMES = ["a", "b", "c"] as const;

/** The parse tree of the declaration under D → T L, T → int | float, L → L , id | id. */
export const DECL_TREE: TreeShape = defineTree(
  "tree",
  branch(
    "D",
    "D",
    branch("T", "T", branch("float", "float")),
    branch("L1", "L", branch("L2", "L", branch("L3", "L", branch("a", "a")), branch("c1", ","), branch("b", "b")), branch("c2", ","), branch("c", "c")),
  ),
);

/** Each list node and the name it adds, from the top: L1 adds c, L2 adds b, L3 adds a. */
const LISTS = [
  { id: "L1", name: "c" },
  { id: "L2", name: "b" },
  { id: "L3", name: "a" },
] as const;

const declLine = (needle: string) => lineOf(DECL_SOURCE, needle);

/**
 * The declaration's type flows from T across to its sibling L, then down the list: an inherited attribute. One step
 * for T.type, one per L node receiving inh, one per name entered into the symbol table (deepest first, as
 * addNames does), and the end.
 *
 * Marks: focus = the node whose attribute is set; settled = the node it comes from; change = a name just entered.
 */
export function recordDeclaration(): Timeline<TreeFrame> {
  const rec = createRecorder<TreeFrame>();
  const badges: Record<string, string> = {};
  const visited: string[] = [];
  rec.step(treeFrame(), `${DECLARATION} declares three names. Their type is at the far left of the tree, and the names are down the right: the type must travel to them.`, declLine("function declare"));
  badges.T = "float";
  rec.step(treeFrame({ marks: { T: "focus", float: "settled" }, badges: { ...badges } }), `T → float: T.type = float, a synthesized attribute, from the keyword below it.`, declLine("const type = d.type.name"));
  badges.L1 = "inh float";
  rec.step(
    treeFrame({ marks: { L1: "focus", T: "settled" }, badges: { ...badges } }),
    `D → T L: L.inh = T.type. This attribute comes from L's sibling, not its children: an inherited attribute.`,
    declLine("addNames(d.list, type"),
  );
  for (const [k, list] of LISTS.slice(1).entries()) {
    badges[list.id] = "inh float";
    rec.step(treeFrame({ marks: { [list.id]: "focus", [LISTS[k]!.id]: "settled" }, badges: { ...badges } }), `L → L₁ , id: L₁.inh = L.inh. The type is handed down to the shorter list.`, declLine("if (l.rest) addNames"));
  }
  for (const list of [...LISTS].reverse()) {
    badges[list.name] = "float";
    visited.push(list.name);
    rec.step(
      treeFrame({ marks: { [list.name]: "change", [list.id]: "settled" }, badges: { ...badges }, visited: [...visited] }),
      `addType(${list.name}, L.inh): ${list.name} goes into the symbol table as a float.`,
      declLine("symbols.set(l.id, inh)"),
    );
  }
  rec.step(
    treeFrame({ marks: Object.fromEntries(NAMES.map((n) => [n, "settled" as VizMark])), badges: { ...badges }, visited: [...visited] }),
    `All three names are floats. The type went right, then down: no bottom-up pass could compute it, but one left-to-right walk can, because every inherited attribute here depends only on what is above or to the left.`,
  );
  return rec.done();
}
