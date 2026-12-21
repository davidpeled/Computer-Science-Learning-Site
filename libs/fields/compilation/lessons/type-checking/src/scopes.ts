/**
 * The block language of the scopes player: `{` opens a block, `}` closes it, `int x ;` or `float x ;` declares, and
 * a bare name uses it (the textbook's example 2.7, with fewer names).
 */
export type Type = "int" | "float";

export interface ScopeEvent {
  /** The token, by index. */
  at: number;
  kind: "open" | "close" | "declare" | "use";
  name?: string;
  type?: Type;
  /** For a use: the block (from 1, outermost first) whose declaration was found, or 0 if none. */
  found?: number;
  /** The blocks open after this token, outermost first: each with its declarations. */
  scopes: { block: number; names: [string, Type][] }[];
}

export function runScopes(tokens: string[]): ScopeEvent[] {
  const events: ScopeEvent[] = [];
  const stack: { block: number; names: Map<string, Type> }[] = [];
  let blocks = 0;
  const snapshot = () => stack.map((s) => ({ block: s.block, names: [...s.names] }));
  for (let at = 0; at < tokens.length; at++) {
    const token = tokens[at]!;
    if (token === "{") {
      stack.push({ block: ++blocks, names: new Map() });
      events.push({ at, kind: "open", scopes: snapshot() });
    } else if (token === "}") {
      stack.pop();
      events.push({ at, kind: "close", scopes: snapshot() });
    } else if (token === "int" || token === "float") {
      const name = tokens[at + 1]!;
      stack.at(-1)!.names.set(name, token);
      at += 2; // the name and the ;
      events.push({ at: at - 2, kind: "declare", name, type: token, scopes: snapshot() });
    } else {
      let found = 0;
      let type: Type | undefined;
      for (let i = stack.length - 1; i >= 0; i--) {
        const t = stack[i]!.names.get(token);
        if (t) {
          found = stack[i]!.block;
          type = t;
          break;
        }
      }
      events.push({ at, kind: "use", name: token, ...(type && { type }), found, scopes: snapshot() });
    }
  }
  return events;
}
