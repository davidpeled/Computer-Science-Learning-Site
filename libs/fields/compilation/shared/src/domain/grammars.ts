import { parseGrammar } from "./grammar";

/**
 * The textbook's two expression grammars (Aho, Lam, Sethi and Ullman, examples 4.28 and 4.34). They describe the
 * same expressions: + and * with the usual precedence, parentheses and identifiers.
 */

/** Without left recursion, for top-down parsing: FIRST and FOLLOW, and the LL(1) table. */
export const LL_GRAMMAR_TEXT = `E  → T E'
E' → + T E' | ε
T  → F T'
T' → * F T' | ε
F  → ( E ) | id`;

/** Left-recursive, for bottom-up parsing: its SLR table has the 12 states of the book. */
export const LR_GRAMMAR_TEXT = `E → E + T | T
T → T * F | F
F → ( E ) | id`;

export const LL_GRAMMAR = parseGrammar(LL_GRAMMAR_TEXT);
export const LR_GRAMMAR = parseGrammar(LR_GRAMMAR_TEXT);

/** The column order the book uses for both tables. */
export const TERMINAL_ORDER = ["id", "+", "*", "(", ")", "$"] as const;
