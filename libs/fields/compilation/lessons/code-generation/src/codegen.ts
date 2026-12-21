/** One three-address instruction: x = y op z, or the copy x = y. */
export interface Instr {
  x: string;
  op?: "+" | "-" | "*";
  args: string[];
  text: string;
}

export const OPS = { "+": "ADD", "-": "SUB", "*": "MUL" } as const;

export function parseInstr(text: string): Instr {
  const [x, rhs] = text.split(" = ") as [string, string];
  const parts = rhs.split(" ");
  return parts.length === 3 ? { x, op: parts[1] as Instr["op"], args: [parts[0]!, parts[2]!], text } : { x, args: [parts[0]!], text };
}

/** The textbook's example block: t, u and v are temporaries; a, b, c and d are live when it ends. */
export const BLOCK_TEXT = ["t = a - b", "u = a - c", "v = t + u", "a = d", "d = v + u"];
export const BLOCK = BLOCK_TEXT.map(parseInstr);
export const LIVE_OUT = ["a", "b", "c", "d"];
export const REGISTERS = ["R1", "R2", "R3"];
export const VARIABLES = ["a", "b", "c", "d", "t", "u", "v"];

/** Why the generator chose a register. */
export type Reason = "empty" | "safe" | "spill" | "reuse";

export type GenEvent =
  | { kind: "load"; i: number; reg: string; v: string; why: Reason; evicted: string[]; instr: string }
  | { kind: "op"; i: number; reg: string; why: Reason; evicted: string[]; instr: string; operands: string[]; already: string[] }
  | { kind: "copy"; i: number; reg: string; already: boolean }
  | { kind: "store"; reg: string; v: string; instr: string; spill: boolean };

export interface Descriptors {
  holds: Map<string, Set<string>>;
  where: Map<string, Set<string>>;
}

/**
 * The simple code generator of the textbook: one block, a few registers, register and address descriptors, and a
 * getReg that prefers a register already holding the value, then an empty one, then one whose values are safe to
 * lose, and only then spills. Reports every choice to `on`, with the descriptors as they stand after it.
 */
export function generate(block: readonly Instr[], liveOut: readonly string[], regs: readonly string[], on: (event: GenEvent, d: Descriptors) => void = () => {}): string[] {
  const code: string[] = [];
  const holds = new Map(regs.map((r) => [r, new Set<string>()]));
  const where = new Map<string, Set<string>>();
  const d = { holds, where };
  const at = (v: string) => where.get(v) ?? where.set(v, new Set(["mem"])).get(v)!;
  const usedLater = (v: string, i: number) => {
    for (const s of block.slice(i + 1)) {
      if (s.args.includes(v)) return true;
      if (s.x === v) return false;
    }
    return false;
  };
  const needed = (v: string, i: number) => usedLater(v, i) || (liveOut.includes(v) && !block.slice(i + 1).some((s) => s.x === v));
  const safe = (r: string, i: number) => [...holds.get(r)!].every((v) => !block[i]!.args.includes(v) && (at(v).has("mem") || !needed(v, i)));
  const pick = (i: number): { reg: string; why: Reason } => {
    const empty = regs.find((r) => holds.get(r)!.size === 0);
    if (empty) return { reg: empty, why: "empty" };
    const taken = regs.find((r) => safe(r, i));
    if (taken) return { reg: taken, why: "safe" };
    const reg = regs[0]!;
    for (const v of holds.get(reg)!)
      if (!at(v).has("mem")) {
        const instr = `ST ${v}, ${reg}`;
        code.push(instr);
        at(v).add("mem");
        on({ kind: "store", reg, v, instr, spill: true }, d);
      }
    return { reg, why: "spill" };
  };
  const put = (r: string, v: string) => {
    const evicted = [...holds.get(r)!];
    for (const old of evicted) at(old).delete(r);
    holds.set(r, new Set([v]));
    return evicted;
  };
  const load = (y: string, i: number) => {
    const found = regs.find((r) => holds.get(r)!.has(y));
    if (found) return found;
    const { reg, why } = pick(i);
    const evicted = put(reg, y);
    at(y).add(reg);
    const instr = `LD ${reg}, ${y}`;
    code.push(instr);
    on({ kind: "load", i, reg, v: y, why, evicted, instr }, d);
    return reg;
  };
  block.forEach((s, i) => {
    const already = s.args.filter((y) => regs.some((r) => holds.get(r)!.has(y)));
    const [ry, rz] = s.args.map((y) => load(y, i)) as [string, string | undefined];
    for (const vs of holds.values()) vs.delete(s.x);
    if (!s.op) {
      holds.get(ry)!.add(s.x);
      where.set(s.x, new Set([ry]));
      on({ kind: "copy", i, reg: ry, already: already.length > 0 }, d);
      return;
    }
    const reuse = (r: string, y: string) => holds.get(r)!.size === 1 && !usedLater(y, i) && (at(y).has("mem") || !needed(y, i));
    const choice: { reg: string; why: Reason } = reuse(ry, s.args[0]!) ? { reg: ry, why: "reuse" } : reuse(rz!, s.args[1]!) ? { reg: rz!, why: "reuse" } : pick(i);
    const instr = `${OPS[s.op]} ${choice.reg}, ${ry}, ${rz}`;
    code.push(instr);
    const evicted = put(choice.reg, s.x);
    where.set(s.x, new Set([choice.reg]));
    on({ kind: "op", i, reg: choice.reg, why: choice.why, evicted, instr, operands: [ry, rz!], already }, d);
  });
  for (const v of liveOut)
    if (!at(v).has("mem")) {
      const reg = [...at(v)][0]!;
      const instr = `ST ${v}, ${reg}`;
      code.push(instr);
      at(v).add("mem");
      on({ kind: "store", reg, v, instr, spill: false }, d);
    }
  return code;
}
