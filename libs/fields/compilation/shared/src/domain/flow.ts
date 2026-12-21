/**
 * Three-address programs as lists of instructions, cut into basic blocks and joined into a flow graph. The basic
 * blocks and data-flow lessons both use the program below and these functions.
 */

/** Sums the positive elements of an array a of n ints, as three-address code (instructions numbered from 1). */
export const SUM_POSITIVE = [
  "i = 0",
  "s = 0",
  "if i >= n goto 10",
  "t1 = 4 * i",
  "x = a[t1]",
  "if x <= 0 goto 8",
  "s = s + x",
  "i = i + 1",
  "goto 3",
  "return s",
] as const;

/** The instruction a jump goes to (1-based), or undefined for an instruction that is not a jump. */
export function jumpTarget(instruction: string): number | undefined {
  const m = /goto (\d+)$/.exec(instruction);
  return m ? Number(m[1]) : undefined;
}

export const isConditional = (instruction: string) => instruction.startsWith("if ");
/** An instruction after which control never falls through to the next one. */
export const endsFlow = (instruction: string) => instruction.startsWith("goto ") || instruction.startsWith("return");

export type LeaderReason = "first" | "target" | "after-jump";

/** The leaders (1-based) with the first reason each one is a leader, in the textbook's three rules. */
export function leaders(code: readonly string[]): Map<number, LeaderReason> {
  const out = new Map<number, LeaderReason>([[1, "first"]]);
  code.forEach((instruction, index) => {
    const target = jumpTarget(instruction);
    if (target === undefined) return;
    if (!out.has(target)) out.set(target, "target");
    if (index + 2 <= code.length && !out.has(index + 2)) out.set(index + 2, "after-jump");
  });
  return out;
}

export interface Block {
  id: string;
  /** First and last instruction, 1-based, inclusive. */
  from: number;
  to: number;
}

/** Each block runs from a leader up to the instruction before the next leader. */
export function basicBlocks(code: readonly string[]): Block[] {
  const starts = [...leaders(code).keys()].sort((a, b) => a - b);
  return starts.map((from, k) => ({ id: `B${k + 1}`, from, to: (starts[k + 1] ?? code.length + 1) - 1 }));
}

export interface FlowEdge {
  from: string;
  to: string;
  /** "jump" when the last instruction jumps there, "next" when control falls through. */
  kind: "jump" | "next";
}

/** The flow graph: an edge to the block a jump goes to, and to the next block unless the last instruction ends the flow. */
export function flowGraph(code: readonly string[]): { blocks: Block[]; edges: FlowEdge[] } {
  const blocks = basicBlocks(code);
  const blockOf = (line: number) => blocks.find((b) => b.from <= line && line <= b.to)!;
  const edges: FlowEdge[] = [];
  blocks.forEach((block, k) => {
    const last = code[block.to - 1]!;
    const target = jumpTarget(last);
    if (target !== undefined) edges.push({ from: block.id, to: blockOf(target).id, kind: "jump" });
    if (!endsFlow(last) && blocks[k + 1]) edges.push({ from: block.id, to: blocks[k + 1]!.id, kind: "next" });
  });
  return { blocks, edges };
}

/** The instructions of a block. */
export const blockCode = (code: readonly string[], block: Block) => code.slice(block.from - 1, block.to);

/* ─────────────────────────────── Liveness ─────────────────────────────── */

const NAME = /\b[a-z][a-z0-9]*\b/g;
const KEYWORDS = new Set(["if", "goto", "return"]);

/** The variables an instruction reads and the one it writes. `a[t1]` reads a and t1. */
export function usesAndDef(instruction: string): { uses: string[]; def?: string } {
  const names = (text: string) => [...text.matchAll(NAME)].map((m) => m[0]).filter((name) => !KEYWORDS.has(name));
  if (instruction.startsWith("if ") || instruction.startsWith("return") || instruction.startsWith("goto")) return { uses: names(instruction.replace(/goto \d+/, "")) };
  const [left, right] = instruction.split(" = ") as [string, string];
  return { uses: names(right), def: left.trim() };
}

/** use[B]: variables read in B before any write in B; def[B]: variables written in B. */
export function useDef(code: readonly string[], block: Block): { use: Set<string>; def: Set<string> } {
  const use = new Set<string>();
  const def = new Set<string>();
  for (const instruction of blockCode(code, block)) {
    const { uses, def: written } = usesAndDef(instruction);
    for (const name of uses) if (!def.has(name)) use.add(name);
    if (written) def.add(written);
  }
  return { use, def };
}
