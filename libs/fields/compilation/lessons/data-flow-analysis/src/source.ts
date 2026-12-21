/** The analysis shown beside the player. timeline.test.ts runs this exact text against the player's result. */
export const LIVENESS_SOURCE = `function liveness(code: string[], blocks: Block[], succ: Map<string, string[]>) {
  const IN = new Map(blocks.map((b) => [b.id, new Set<string>()]));
  const OUT = new Map(blocks.map((b) => [b.id, new Set<string>()]));
  let changed = true;
  while (changed) {
    changed = false;
    for (const b of [...blocks].reverse()) { // backward
      const { use, def } = useDef(code, b);
      const out = new Set(succ.get(b.id)!.flatMap((s) => [...IN.get(s)!])); // OUT = ∪ IN[s]
      const inn = new Set([...use, ...[...out].filter((v) => !def.has(v))]); // use ∪ (OUT − def)
      if (inn.size !== IN.get(b.id)!.size) changed = true; // the sets only grow
      OUT.set(b.id, out);
      IN.set(b.id, inn);
    }
  }
  return { IN, OUT };
}`;
