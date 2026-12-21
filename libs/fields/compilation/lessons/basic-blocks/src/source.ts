/** The code shown beside the first player. timeline.test.ts runs this exact text against the field's own partition. */
export const PARTITION_SOURCE = `function partition(code: string[]): Block[] {
  const leaders = new Set([1]); // rule 1: the first instruction
  code.forEach((ins, i) => {
    const target = jumpTarget(ins);
    if (target === undefined) return;
    leaders.add(target); // rule 2: where a jump goes
    if (i + 2 <= code.length) leaders.add(i + 2); // rule 3: right after a jump
  });
  const starts = [...leaders].sort((a, b) => a - b);
  return starts.map((from, k) => ({ from, to: (starts[k + 1] ?? code.length + 1) - 1 }));
}`;
