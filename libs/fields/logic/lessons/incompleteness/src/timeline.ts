import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { defineTruthTable, lineOf, truthCellKey, truthTableFrame, type TruthCell, type TruthTableFrame, type TruthTableShape } from "@cs/logic-shared";
import { CODE, FORMULAS } from "./lesson-data";
import { DIAGONAL_SOURCE, NUMBER_SOURCE } from "./source";

const numberLine = (needle: string) => lineOf(NUMBER_SOURCE, needle);
export const NUMBER_LINES = {
  codes: numberLine("const CODE"),
  append: numberLine("n = n * 10n"),
  done: numberLine("return n;"),
} as const;

const diagonalLine = (needle: string) => lineOf(DIAGONAL_SOURCE, needle);
export const DIAGONAL_LINES = {
  start: diagonalLine("function diagonal"),
  flip: diagonalLine("d.push(!provable(n, n));"),
  done: diagonalLine("return d;"),
} as const;

/** The lesson's own encoder: the same digits, kept symbol by symbol. */
export function encode(formula: string): { symbol: string; code: number; soFar: bigint }[] {
  let n = 0n;
  return [...formula].map((symbol) => {
    const code = CODE[symbol];
    if (code === undefined) throw new Error(`No code for "${symbol}".`);
    n = n * 10n + BigInt(code);
    return { symbol, code, soFar: n };
  });
}

/** Back from the number to the formula: read the digits. */
export function decode(n: bigint): string {
  const symbolOf = Object.fromEntries(Object.entries(CODE).map(([symbol, code]) => [String(code), symbol]));
  return [...n.toString()].map((digit) => symbolOf[digit] ?? "?").join("");
}

export const numberTable = (length: number): TruthTableShape =>
  defineTruthTable(
    [
      { id: "i", label: "#", input: true },
      { id: "symbol", label: "Symbol", input: true },
      { id: "code", label: "Code" },
    ],
    length,
    "Number so far",
  );

/**
 * Encoding a formula symbol by symbol. Marks: focus = the symbol being encoded; change = its digit;
 * settled = encoded symbols.
 */
export function recordNumbering(formula: string): Timeline<TruthTableFrame> {
  const parts = encode(formula);
  const shape = numberTable(parts.length);
  const rec = createRecorder<TruthTableFrame>();
  const values: TruthCell[][] = parts.map((part, i) => [String(i + 1), part.symbol, null]);
  const notes: Record<number, string> = {};
  const cellMarks: Record<string, VizMark> = {};
  const snap = () => values.map((row) => [...row]);
  rec.step(
    truthTableFrame(shape, { values: snap() }),
    `${formula} says “0 is not 1” (S0, the successor of 0, is 1). Gödel's first move: turn every formula into a number, so that statements about formulas become statements about numbers. Each symbol gets a digit.`,
    NUMBER_LINES.codes,
  );
  parts.forEach((part, i) => {
    values[i]![2] = String(part.code);
    notes[i] = part.soFar.toString();
    rec.step(
      truthTableFrame(shape, { values: snap(), notes: { ...notes }, rowMarks: { [i]: "focus" }, cellMarks: { ...cellMarks, [truthCellKey(i, "code")]: "change" } }),
      `“${part.symbol}” has code ${part.code}: multiply what we have by 10 and add ${part.code}, giving ${part.soFar}.`,
      NUMBER_LINES.append,
    );
    cellMarks[truthCellKey(i, "code")] = "settled";
    cellMarks[truthCellKey(i, "symbol")] = "settled";
  });
  const n = parts.at(-1)!.soFar;
  rec.step(
    truthTableFrame(shape, { values: snap(), notes: { ...notes }, cellMarks, verdict: { holds: true, text: `⌜${formula}⌝ = ${n}` } }),
    `The Gödel number of ${formula} is ${n}, and reading its digits back gives ${decode(n)}: nothing is lost. A proof is a list of formulas, so it gets a number too, and “p is the number of a proof of the formula with number f” becomes a property of two numbers that a program can check, so a formula of arithmetic can express it.`,
    NUMBER_LINES.done,
  );
  return rec.done();
}

export const diagonalTable = (count: number): TruthTableShape =>
  defineTruthTable(
    [{ id: "formula", label: "Formula", input: true }, ...Array.from({ length: count }, (_, n) => ({ id: `n${n}`, label: `n = ${n}` }))],
    count + 1,
    "Compared with D",
  );

/**
 * The diagonal argument on the first few formulas. Rows are φ0 … φ(k-1) and then D; cells say whether φk(n) is
 * provable. Marks: focus = the diagonal cell being flipped; change = D's cell; settled = cells that differ.
 */
export function recordDiagonal(): Timeline<TruthTableFrame> {
  const count = FORMULAS.length;
  const shape = diagonalTable(count);
  const rec = createRecorder<TruthTableFrame>();
  const provable = (k: number, n: number) => FORMULAS[k]!.holds(n);
  const values: TruthCell[][] = [...FORMULAS.map((f, k) => [f.label, ...Array.from({ length: count }, (_, n) => provable(k, n))]), ["D", ...Array.from({ length: count }, () => null)]];
  const notes: Record<number, string> = {};
  const cellMarks: Record<string, VizMark> = {};
  const snap = () => values.map((row) => [...row]);
  const d = count;
  rec.step(
    truthTableFrame(shape, { values: snap(), rowMarks: { [d]: "accent" } }),
    `List every formula with one free variable x: φ0, φ1, φ2, … in the order of their Gödel numbers (here, the first ${count}). Row k, column n says whether φk(n) is provable. For simple formulas like these, provable means true. Now build a new formula D, row by row of this list.`,
    DIAGONAL_LINES.start,
  );
  for (let n = 0; n < count; n++) {
    const cell = provable(n, n);
    values[d]![1 + n] = !cell;
    notes[n] = `differs at n = ${n}`;
    rec.step(
      truthTableFrame(shape, {
        values: snap(),
        notes: { ...notes },
        rowMarks: { [d]: "accent" },
        cellMarks: { ...cellMarks, [truthCellKey(n, `n${n}`)]: "focus", [truthCellKey(d, `n${n}`)]: "change" },
      }),
      `D(${n}) says “φ${n}(${n}) is not provable”. φ${n} is “${FORMULAS[n]!.text}”, and φ${n}(${n}) is ${cell ? "provable" : "not provable"}, so D(${n}) is ${cell ? "F" : "T"}. D and φ${n} disagree at n = ${n}.`,
      DIAGONAL_LINES.flip,
    );
    cellMarks[truthCellKey(n, `n${n}`)] = "settled";
    cellMarks[truthCellKey(d, `n${n}`)] = "settled";
  }
  rec.step(
    truthTableFrame(shape, { values: snap(), notes: { ...notes }, cellMarks, rowMarks: { [d]: "accent" }, verdict: { holds: false, text: "D differs from every φk" } }),
    `D differs from each φk on the diagonal, so it differs from every formula on the list. But “p is a proof of the formula numbered f” is something a program checks, so “φn(n) is not provable” can be written in arithmetic: D is a formula with one free variable, and it must be on the list: D = φd for some d. At n = d, D(d) says “φd(d), that is D(d) itself, is not provable”. That sentence G says “I am not provable”.`,
    DIAGONAL_LINES.done,
  );
  return rec.done();
}
