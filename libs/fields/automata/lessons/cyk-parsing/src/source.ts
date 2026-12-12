/** The code shown beside the table: CYK on the same grammar as BRACKETS in ./grammar. A test checks they agree. */
export const SOURCE = `// Chomsky normal form: head → left right, or head → terminal.
const pairs = [["S", "S", "S"], ["S", "L", "R"], ["S", "L", "T"], ["T", "S", "R"]];
const terminals = { "(": ["L"], ")": ["R"] };

function cyk(word: string): boolean {
  const n = word.length;
  // table[len][start]: the variables that derive the len symbols from start.
  const table: Set<string>[][] = [];
  table[1] = [...word].map((c) => new Set(terminals[c]));
  for (let len = 2; len <= n; len++) {
    table[len] = [];
    for (let start = 0; start + len <= n; start++) {
      const cell = new Set<string>();
      for (let split = 1; split < len; split++) {
        const left = table[split][start];
        const right = table[len - split][start + split];
        for (const [head, b, c] of pairs) {
          if (left.has(b) && right.has(c)) cell.add(head);
        }
      }
      table[len][start] = cell;
    }
  }
  return table[n][0].has("S");
}

cyk("(())"); // true`;
