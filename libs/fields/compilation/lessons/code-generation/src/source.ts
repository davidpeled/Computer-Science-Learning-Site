/** The generator shown beside the player. timeline.test.ts runs this exact text and compares its code with the player's. */
export const GENERATOR_SOURCE = `function generate(block: Instr[], liveOut: string[], regs: string[]): string[] {
  const code: string[] = [];
  const holds = new Map(regs.map((r) => [r, new Set<string>()])); // register descriptors
  const where = new Map<string, Set<string>>(); // address descriptors
  const at = (v: string) => where.get(v) ?? where.set(v, new Set(["mem"])).get(v)!;
  const usedLater = (v: string, i: number) => {
    for (const s of block.slice(i + 1)) {
      if (s.args.includes(v)) return true;
      if (s.x === v) return false;
    }
    return false;
  };
  const needed = (v: string, i: number) =>
    usedLater(v, i) || (liveOut.includes(v) && !block.slice(i + 1).some((s) => s.x === v));
  // a register can be taken when each value in it is also in memory, or never needed again
  const safe = (r: string, i: number) =>
    [...holds.get(r)!].every((v) => !block[i].args.includes(v) && (at(v).has("mem") || !needed(v, i)));
  const pick = (i: number) => {
    const free = regs.find((r) => holds.get(r)!.size === 0) ?? regs.find((r) => safe(r, i));
    if (free) return free;
    for (const v of holds.get(regs[0])!) if (!at(v).has("mem")) code.push(\`ST \${v}, \${regs[0]}\`), at(v).add("mem");
    return regs[0]; // spill
  };
  const put = (r: string, v: string) => {
    for (const old of holds.get(r)!) at(old).delete(r);
    holds.set(r, new Set([v]));
  };
  const load = (y: string, i: number) => {
    const found = regs.find((r) => holds.get(r)!.has(y));
    if (found) return found;
    const r = pick(i);
    put(r, y);
    at(y).add(r);
    code.push(\`LD \${r}, \${y}\`);
    return r;
  };
  block.forEach((s, i) => {
    const [ry, rz] = s.args.map((y) => load(y, i));
    for (const vs of holds.values()) vs.delete(s.x);
    if (!s.op) return void (holds.get(ry)!.add(s.x), where.set(s.x, new Set([ry]))); // a copy
    const reuse = (r: string, y: string) =>
      holds.get(r)!.size === 1 && !usedLater(y, i) && (at(y).has("mem") || !needed(y, i));
    const rx = reuse(ry, s.args[0]) ? ry : reuse(rz, s.args[1]) ? rz : pick(i);
    code.push(\`\${OPS[s.op]} \${rx}, \${ry}, \${rz}\`);
    put(rx, s.x);
    where.set(s.x, new Set([rx]));
  });
  for (const v of liveOut) if (!at(v).has("mem")) code.push(\`ST \${v}, \${[...at(v)][0]}\`);
  return code;
}`;
