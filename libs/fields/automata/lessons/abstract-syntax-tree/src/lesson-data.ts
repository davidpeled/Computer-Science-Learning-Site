/** The expression the parser and the evaluator players use. */
export const EXAMPLE = "2 * (3 + 4) - 5";

/** The expression drawn as a parse tree beside its AST. */
export const PARSE_TREE_EXAMPLE = "2 + 3 * 4";

/** What "Your turn" starts with, and the expressions it suggests. */
export const SUGGESTIONS = ["1 - 2 - 3", "2 + 3 * 4", "8 / 4 / 2", "(1 + 2) * (3 + 4)"] as const;
