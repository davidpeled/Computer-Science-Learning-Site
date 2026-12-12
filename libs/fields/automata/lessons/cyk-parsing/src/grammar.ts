/**
 * A grammar in Chomsky normal form, and the CYK algorithm on it. Every rule is A → B C (two variables) or
 * A → a (one terminal), so a substring longer than one symbol comes from splitting it in two.
 */
export interface CnfGrammar {
  start: string;
  /** [head, left, right]: head → left right. */
  pairs: [string, string, string][];
  /** For each terminal, the variables with a rule head → terminal. */
  terminals: Record<string, string[]>;
  /** The variables, in the order a cell lists them. */
  variables: string[];
}

/** Balanced brackets, at least one pair: S → S S | L R | L T, T → S R, L → (, R → ). */
export const BRACKETS: CnfGrammar = {
  start: "S",
  pairs: [
    ["S", "S", "S"],
    ["S", "L", "R"],
    ["S", "L", "T"],
    ["T", "S", "R"],
  ],
  terminals: { "(": ["L"], ")": ["R"] },
  variables: ["S", "T", "L", "R"],
};

/** One way to split a substring: the left part's cell, the right part's cell, and the rules that join them. */
export interface CykSplit {
  /** Length of the left part. */
  split: number;
  /** The rules head → left right that fire, as [head, left, right]. */
  fired: [string, string, string][];
}

export interface CykCell {
  len: number;
  start: number;
  /** The variables that derive the substring, in the grammar's order. */
  vars: string[];
  /** Every split tried, in order (none for a single symbol). */
  splits: CykSplit[];
}

/** Fills the CYK table for `word`: `table[len - 1][start]`, in the order the algorithm fills it. */
export function cyk(grammar: CnfGrammar, word: string[]): { table: CykCell[][]; order: CykCell[]; accepted: boolean } {
  const n = word.length;
  const ordered = (set: Set<string>) => grammar.variables.filter((v) => set.has(v));
  const table: CykCell[][] = [word.map((symbol, start) => ({ len: 1, start, vars: ordered(new Set(grammar.terminals[symbol] ?? [])), splits: [] }))];
  const order = [...table[0]!];
  for (let len = 2; len <= n; len++) {
    const row: CykCell[] = [];
    for (let start = 0; start + len <= n; start++) {
      const found = new Set<string>();
      const splits: CykSplit[] = [];
      for (let split = 1; split < len; split++) {
        const left = table[split - 1]![start]!.vars;
        const right = table[len - split - 1]![start + split]!.vars;
        const fired = grammar.pairs.filter(([, b, c]) => left.includes(b) && right.includes(c));
        for (const [head] of fired) found.add(head);
        splits.push({ split, fired });
      }
      const cell = { len, start, vars: ordered(found), splits };
      row.push(cell);
      order.push(cell);
    }
    table.push(row);
  }
  return { table, order, accepted: n > 0 && table[n - 1]![0]!.vars.includes(grammar.start) };
}

/** Balanced brackets, the language of BRACKETS: at least one pair, and every ) closes an earlier (. */
export function isBalanced(word: string): boolean {
  let depth = 0;
  for (const c of word) {
    depth += c === "(" ? 1 : -1;
    if (depth < 0) return false;
  }
  return word.length > 0 && depth === 0;
}
