import { branch, defineTree, type TreeShape, type TreeSpec } from "@cs/visualization";
import { LR_GRAMMAR, lrParse, slrTable } from "@cs/compilation-shared";

/**
 * Builds the parse tree of an expression with the field's SLR parser: every shift makes a leaf, every reduction
 * a node over the nodes it pops. Numbers are read as the grammar's id token, with their digits as the lexeme.
 */
export interface ParseNode {
  id: string;
  symbol: string;
  /** The text of a leaf: a digit sequence, or the operator itself. */
  lexeme?: string;
  /** The production (numbered in the augmented grammar) an interior node was reduced by. */
  production?: number;
  children: ParseNode[];
}

const SLR = slrTable(LR_GRAMMAR);

export function parseTree(source: string): ParseNode {
  const lexemes = source.match(/\d+|[-+*/()]/g) ?? [];
  const tokens = lexemes.map((lexeme) => (/^\d/.test(lexeme) ? "id" : lexeme));
  const g = SLR.automaton.grammar;
  const stack: ParseNode[] = [];
  let next = 0;
  for (const step of lrParse(SLR, tokens)) {
    if (step.kind === "shift") stack.push({ id: `p${next++}`, symbol: tokens[step.read]!, lexeme: lexemes[step.read]!, children: [] });
    else if (step.kind === "reduce") {
      const p = g.productions[step.production!]!;
      const children = stack.splice(stack.length - p.body.length, p.body.length);
      stack.push({ id: `p${next++}`, symbol: p.head, production: step.production!, children });
    } else if (step.kind === "error") throw new Error(`"${source}" is not an expression.`);
  }
  return stack[0]!;
}

/** The leaf labels the tree shows: the digits for a number (written digit in the grammar), the operator otherwise. */
export function treeShape(root: ParseNode): TreeShape {
  const spec = (node: ParseNode): TreeSpec => branch(node.id, node.lexeme ?? node.symbol, ...node.children.map(spec));
  return defineTree("tree", spec(root));
}

export function postorder(node: ParseNode): ParseNode[] {
  return [...node.children.flatMap(postorder), node];
}
