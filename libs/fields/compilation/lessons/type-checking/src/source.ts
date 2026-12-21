/** The code shown beside the first two players. timeline.test.ts runs this exact text against the field's checker. */
export const CHECK_SOURCE = `function typeOf(e: Expr, symbols: Symbols): Type {
  switch (e.kind) {
    case "num":
      return e.text.includes(".") ? "float" : "int";
    case "id":
      return symbols.lookup(e.name) ?? fail(\`\${e.name} is not declared\`);
    case "bin": {
      const left = typeOf(e.left, symbols);
      const right = typeOf(e.right, symbols);
      if (left === right) return left;
      widen(left === "int" ? e.left : e.right); // insert inttofloat
      return "float";
    }
  }
}

function checkAssign(s: Assign, symbols: Symbols): void {
  const target = symbols.lookup(s.target.name);
  const value = typeOf(s.value, symbols);
  if (value === "float" && target === "int") fail("a float cannot be stored in an int");
  if (value === "int" && target === "float") widen(s.value);
}`;

/** The code shown beside the scopes player: a chain of tables, one per block. */
export const SCOPE_SOURCE = `class Scope {
  names = new Map<string, Type>();
  constructor(readonly outer: Scope | null) {}

  declare(name: string, type: Type) {
    this.names.set(name, type);
  }

  lookup(name: string): Type | undefined {
    for (let s: Scope | null = this; s; s = s.outer) {
      const type = s.names.get(name);
      if (type) return type; // the innermost declaration wins
    }
    return undefined;
  }
}`;
