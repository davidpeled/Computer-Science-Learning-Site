/** The code shown beside the first player: the semantic rules, run children first. timeline.test.ts runs it. */
export const EVAL_SOURCE = `function val(n: Node): number {
  const [a, , b] = n.children.map(val);
  switch (n.rule) {
    case "E → E + T": return a + b;
    case "E → T":
    case "T → F":     return a;
    case "T → T * F": return a * b;
    case "F → ( E )": return n.children.map(val)[1];
    case "F → digit": return Number(n.children[0].lexeme);
  }
}`;

/** The code shown beside the second player: an inherited attribute passed down the list of names. */
export const DECL_SOURCE = `function declare(d: Decl, symbols: Map<string, string>) {
  const type = d.type.name;          // T.type, synthesized: float
  addNames(d.list, type, symbols);   // L.inh = T.type
}

function addNames(l: List, inh: string, symbols: Map<string, string>) {
  if (l.rest) addNames(l.rest, inh, symbols); // L1.inh = L.inh
  symbols.set(l.id, inh);                     // addType(id.entry, L.inh)
}`;
