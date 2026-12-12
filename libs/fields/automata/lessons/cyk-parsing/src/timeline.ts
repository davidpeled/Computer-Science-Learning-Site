import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { automatonFrame, chartKey, defineAutomaton, lineOf, symbols, type AutomatonFrame, type ChartFrame } from "@cs/automata-shared";
import { BRACKETS, cyk, type CykCell } from "./grammar";
import { SOURCE } from "./source";

/** The CYK table has no machine to draw, only the table. */
export const NO_MACHINE = defineAutomaton([], []);

const at = (needle: string) => lineOf(SOURCE, needle);
export const LINES = {
  setup: at("const table: Set<string>[][] = [];"),
  singles: at("table[1] = [...word].map"),
  cell: [at("for (let split = 1; split < len; split++)"), at("if (left.has(b) && right.has(c)) cell.add(head);")],
  empty: at("table[len][start] = cell;"),
  end: at('return table[n][0].has("S");'),
} as const;

const text = (vars: string[]) => vars.join(", ");

/** The chart with every cell in `filled` written in, and the rest still empty. */
function chart(word: string[], table: CykCell[][], filled: Set<CykCell>, marks: Partial<Record<string, VizMark>>): ChartFrame {
  return {
    label: "Table",
    word,
    rows: table.map((row) => row.map((cell) => (filled.has(cell) ? text(cell.vars) : null))),
    marks,
  };
}

/**
 * CYK on `word` with the brackets grammar: the single symbols in one step, then one step per longer cell, from
 * short substrings to the whole word, and the verdict.
 *
 * Marks: focus = the cell being filled; accent = the two cells a rule combined; change = the cells just filled
 * (the first row); settled = the top cell when it holds S.
 */
export function recordParse(input: string): Timeline<AutomatonFrame> {
  const rec = createRecorder<AutomatonFrame>();
  const word = symbols(input);
  const n = word.length;
  const { table, order, accepted } = cyk(BRACKETS, word);
  const filled = new Set<CykCell>();
  const piece = (cell: { len: number; start: number }) => input.slice(cell.start, cell.start + cell.len);

  rec.step(
    automatonFrame({ chart: chart(word, table, filled, {}) }),
    `Parse ${input}. The table has a cell for every substring, sitting over the symbols it covers: the bottom row is single symbols, the top cell is the whole word. Each cell will hold the variables that can derive its substring.`,
    LINES.setup,
  );

  const singles = table[0]!;
  for (const cell of singles) filled.add(cell);
  rec.step(
    automatonFrame({ chart: chart(word, table, filled, Object.fromEntries(singles.map((c) => [chartKey(1, c.start), "change" as VizMark]))) }),
    "Length 1 first: a ( can only come from the rule L → (, and a ) only from R → ). Every other cell is built from two smaller ones.",
    LINES.singles,
  );

  for (const cell of order.slice(n)) {
    filled.add(cell);
    const marks: Partial<Record<string, VizMark>> = { [chartKey(cell.len, cell.start)]: "focus" };
    const hits = cell.splits.filter((s) => s.fired.length);
    for (const { split } of hits) {
      marks[chartKey(split, cell.start)] = "accent";
      marks[chartKey(cell.len - split, cell.start + split)] = "accent";
    }
    const said = hits.map(({ split, fired }) => {
      const left = piece({ len: split, start: cell.start });
      const right = piece({ len: cell.len - split, start: cell.start + split });
      return `${left} + ${right} gives ${fired.map(([head, b, c]) => `${b} ${c}, and ${head} → ${b} ${c}`).join("; ")}`;
    });
    const caption = hits.length
      ? `${piece(cell)}: try every split into two shorter pieces. ${said.join(". ")}. So ${text(cell.vars)}.${cell.splits.length > hits.length ? ` The other ${cell.splits.length - hits.length === 1 ? "split gives" : `${cell.splits.length - hits.length} splits give`} nothing.` : ""}`
      : `${piece(cell)}: ${cell.splits.length === 1 ? "its only split does not match" : `none of its ${cell.splits.length} splits matches`} the right side of a rule, so no variable derives it: ∅.`;
    rec.step(automatonFrame({ chart: chart(word, table, filled, marks) }), caption, hits.length ? LINES.cell : LINES.empty);
  }

  const top = table[n - 1]![0]!;
  rec.step(
    automatonFrame({
      chart: chart(word, table, filled, { [chartKey(n, 0)]: accepted ? "settled" : "change" }),
      result: { accepted, text: accepted ? "In L" : "Not in L" },
    }),
    accepted
      ? `The top cell holds S, the start variable, so S derives the whole word: ${input} is balanced. Following the splits back down gives its parse tree.`
      : `The top cell ${top.vars.length ? `holds ${text(top.vars)} but not S` : "is empty"}, so S cannot derive the whole word: ${input} is not balanced.`,
    LINES.end,
  );
  return rec.done();
}
