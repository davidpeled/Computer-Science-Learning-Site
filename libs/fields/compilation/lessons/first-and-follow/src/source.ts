/** The code shown beside the players. timeline.test.ts runs this exact text and compares it with the field's own. */
export const FIRST_SOURCE = `function firstSets(g: Grammar): Sets {
  const first = new Map(g.nonterminals.map((A) => [A, new Set<string>()]));
  let changed = true;
  while (changed) {
    changed = false;
    for (const { head, body } of g.productions) {
      for (const t of firstOf(body, first, g)) {
        if (first.get(head)!.has(t)) continue;
        first.get(head)!.add(t);
        changed = true;
      }
    }
  }
  return first;
}

function firstOf(symbols: string[], first: Sets, g: Grammar): Set<string> {
  const out = new Set<string>();
  for (const X of symbols) {
    if (!g.nonterminals.includes(X)) return out.add(X); // a terminal
    for (const t of first.get(X)!) if (t !== "ε") out.add(t);
    if (!first.get(X)!.has("ε")) return out; // X cannot vanish
  }
  return out.add("ε"); // every symbol can vanish
}`;

export const FOLLOW_SOURCE = `function followSets(g: Grammar, first: Sets): Sets {
  const follow = new Map(g.nonterminals.map((A) => [A, new Set<string>()]));
  follow.get(g.start)!.add("$");
  let changed = true;
  while (changed) {
    changed = false;
    for (const { head, body } of g.productions) {
      body.forEach((B, i) => {
        if (!g.nonterminals.includes(B)) return;
        const rest = firstOf(body.slice(i + 1), first, g);
        const add = [...rest].filter((t) => t !== "ε");
        if (rest.has("ε")) add.push(...follow.get(head)!);
        for (const t of add) {
          if (follow.get(B)!.has(t)) continue;
          follow.get(B)!.add(t);
          changed = true;
        }
      });
    }
  }
  return follow;
}`;
