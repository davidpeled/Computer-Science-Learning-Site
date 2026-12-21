/**
 * Context-free grammars and the parsers built from them: FIRST and FOLLOW sets, the LL(1) table and its
 * predictive parser, the LR(0) items, the SLR table and the shift-reduce parser that runs it. The FIRST and
 * FOLLOW, LL(1) and LR lessons all run this code and record their steps from what it reports.
 */

/** The empty string, in a production's body and in FIRST sets. */
export const EPSILON = "ε";
/** The end of the input, in FOLLOW sets and parse tables. */
export const END = "$";

export interface Production {
  head: string;
  /** The symbols of the body, in order; empty for an ε-production. */
  body: string[];
}

export interface Grammar {
  /** The start symbol: the head of the first production. */
  start: string;
  productions: Production[];
  /** In the order their first production appears. */
  nonterminals: string[];
  /** In the order they first appear in a body. */
  terminals: string[];
}

/**
 * Reads a grammar written one nonterminal per line, alternatives split by |, symbols split by spaces:
 *
 *     E  → T E'
 *     E' → + T E' | ε
 *
 * `->` works for →. A symbol is a nonterminal when it heads a line; every other symbol is a terminal.
 */
export function parseGrammar(text: string): Grammar {
  const productions: Production[] = [];
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  for (const line of lines) {
    const [head, rest] = line.split(/→|->/).map((part) => part.trim());
    if (!head || rest === undefined || /\s/.test(head)) throw new Error(`"${line}" is not a production: write it as "A → α | β".`);
    for (const alternative of rest.split("|")) {
      const body = alternative.trim().split(/\s+/).filter(Boolean);
      productions.push({ head, body: body.length === 1 && body[0] === EPSILON ? [] : body });
    }
  }
  if (productions.length === 0) throw new Error("A grammar needs at least one production.");
  const nonterminals = [...new Set(productions.map((p) => p.head))];
  const heads = new Set(nonterminals);
  const terminals = [...new Set(productions.flatMap((p) => p.body.filter((symbol) => !heads.has(symbol))))];
  return { start: productions[0]!.head, productions, nonterminals, terminals };
}

export const isNonterminal = (grammar: Grammar, symbol: string): boolean => grammar.nonterminals.includes(symbol);

/** "E → T E'", "E' → ε". */
export function showProduction(p: Production): string {
  return `${p.head} → ${p.body.length ? p.body.join(" ") : EPSILON}`;
}

/** A set as the textbook writes it, in a fixed order: terminals in the grammar's order, ε and $ last. */
export function showSet(grammar: Grammar, set: ReadonlySet<string>): string {
  return sortSymbols(grammar, set).join(", ");
}

export function sortSymbols(grammar: Grammar, set: Iterable<string>): string[] {
  const order = [...grammar.terminals, EPSILON, END];
  return [...set].sort((a, b) => order.indexOf(a) - order.indexOf(b));
}

/* ─────────────────────────── FIRST and FOLLOW ─────────────────────────── */

export type SymbolSets = Map<string, Set<string>>;

/** One change a round of the fixpoint made: `added` joined the set of `symbol` because of production `production`. */
export interface SetChange {
  symbol: string;
  added: string[];
  production: number;
}

export interface Fixpoint {
  sets: SymbolSets;
  /** The changes of each round, in order. The last round changes nothing: that is how the fixpoint knows it is done. */
  rounds: SetChange[][];
  /** The sets after each round. */
  snapshots: SymbolSets[];
}

const copy = (sets: SymbolSets): SymbolSets => new Map([...sets].map(([key, value]) => [key, new Set(value)]));

/** FIRST of a string of symbols, given FIRST of every nonterminal: ε in it only if every symbol can vanish. */
export function firstOfString(grammar: Grammar, first: SymbolSets, symbols: string[]): Set<string> {
  const result = new Set<string>();
  for (const symbol of symbols) {
    if (!isNonterminal(grammar, symbol)) {
      result.add(symbol);
      return result;
    }
    const set = first.get(symbol)!;
    for (const t of set) if (t !== EPSILON) result.add(t);
    if (!set.has(EPSILON)) return result;
  }
  result.add(EPSILON);
  return result;
}

/**
 * FIRST of every nonterminal, as a fixpoint: start with empty sets and go over the productions in order, adding
 * FIRST of each body to the set of its head, until a whole round adds nothing.
 */
export function firstSets(grammar: Grammar): Fixpoint {
  const sets: SymbolSets = new Map(grammar.nonterminals.map((n) => [n, new Set<string>()]));
  const rounds: SetChange[][] = [];
  const snapshots: SymbolSets[] = [];
  for (;;) {
    const changes: SetChange[] = [];
    grammar.productions.forEach((p, index) => {
      const set = sets.get(p.head)!;
      const added = sortSymbols(grammar, [...firstOfString(grammar, sets, p.body)].filter((t) => !set.has(t)));
      for (const t of added) set.add(t);
      if (added.length) changes.push({ symbol: p.head, added, production: index });
    });
    rounds.push(changes);
    snapshots.push(copy(sets));
    if (changes.length === 0) return { sets, rounds, snapshots };
  }
}

/**
 * FOLLOW of every nonterminal, as a fixpoint: $ follows the start symbol; for every A → α B β, FIRST(β) without ε
 * follows B, and when β can vanish, all of FOLLOW(A) follows B too.
 */
export function followSets(grammar: Grammar, first: SymbolSets): Fixpoint {
  const sets: SymbolSets = new Map(grammar.nonterminals.map((n) => [n, new Set<string>(n === grammar.start ? [END] : [])]));
  const rounds: SetChange[][] = [];
  const snapshots: SymbolSets[] = [];
  for (;;) {
    const changes: SetChange[] = [];
    grammar.productions.forEach((p, index) => {
      p.body.forEach((symbol, i) => {
        if (!isNonterminal(grammar, symbol)) return;
        const rest = firstOfString(grammar, first, p.body.slice(i + 1));
        const incoming = new Set([...rest].filter((t) => t !== EPSILON));
        if (rest.has(EPSILON)) for (const t of sets.get(p.head)!) incoming.add(t);
        const set = sets.get(symbol)!;
        const added = sortSymbols(grammar, [...incoming].filter((t) => !set.has(t)));
        for (const t of added) set.add(t);
        if (added.length) changes.push({ symbol, added, production: index });
      });
    });
    rounds.push(changes);
    snapshots.push(copy(sets));
    if (changes.length === 0) return { sets, rounds, snapshots };
  }
}

/* ─────────────────────────────── LL(1) ─────────────────────────────── */

/** table.get(A).get(a) lists the productions (by index) to use for A when the next token is a. More than one is a conflict. */
export type LL1Table = Map<string, Map<string, number[]>>;

/** The LL(1) table: A → α goes under every terminal of FIRST(α), and under FOLLOW(A) when α can vanish. */
export function ll1Table(grammar: Grammar, first: SymbolSets, follow: SymbolSets): LL1Table {
  const table: LL1Table = new Map(grammar.nonterminals.map((n) => [n, new Map<string, number[]>()]));
  const put = (head: string, terminal: string, index: number) => {
    const row = table.get(head)!;
    const cell = row.get(terminal) ?? [];
    if (!cell.includes(index)) cell.push(index);
    row.set(terminal, cell);
  };
  grammar.productions.forEach((p, index) => {
    const f = firstOfString(grammar, first, p.body);
    for (const t of f) if (t !== EPSILON) put(p.head, t, index);
    if (f.has(EPSILON)) for (const t of follow.get(p.head)!) put(p.head, t, index);
  });
  return table;
}

export interface ParseStep {
  /** The stack before the move, bottom first. */
  stack: string[];
  /** How many tokens have been read before the move. */
  read: number;
  /** "match", "expand" (LL), "shift", "reduce", "goto" (LR), "accept" or "error". */
  kind: "match" | "expand" | "shift" | "reduce" | "accept" | "error";
  /** The production used, for expand and reduce. */
  production?: number;
  /** The table cell consulted: its row (a nonterminal or a state) and its column (a terminal). */
  cell?: { row: string; column: string };
  /** The LR state shifted to. */
  target?: number;
}

/** The predictive parser: a stack of grammar symbols, the table chooses each expansion. `tokens` ends without $. */
export function ll1Parse(grammar: Grammar, table: LL1Table, tokens: string[]): ParseStep[] {
  const input = [...tokens, END];
  const stack = [END, grammar.start];
  const steps: ParseStep[] = [];
  let read = 0;
  for (let guard = 0; guard < 500; guard++) {
    const top = stack.at(-1)!;
    const next = input[read]!;
    if (top === END && next === END) {
      steps.push({ stack: [...stack], read, kind: "accept" });
      return steps;
    }
    if (!isNonterminal(grammar, top)) {
      if (top !== next) {
        steps.push({ stack: [...stack], read, kind: "error" });
        return steps;
      }
      steps.push({ stack: [...stack], read, kind: "match" });
      stack.pop();
      read++;
      continue;
    }
    const cell = table.get(top)!.get(next);
    if (!cell || cell.length !== 1) {
      steps.push({ stack: [...stack], read, kind: "error", cell: { row: top, column: next } });
      return steps;
    }
    steps.push({ stack: [...stack], read, kind: "expand", production: cell[0]!, cell: { row: top, column: next } });
    stack.pop();
    stack.push(...[...grammar.productions[cell[0]!]!.body].reverse());
  }
  throw new Error("The parser did not stop.");
}

/* ──────────────────────────────── LR ──────────────────────────────── */

/** An LR(0) item: a production with a dot in its body, before the symbol at `dot`. */
export interface Item {
  production: number;
  dot: number;
}

/** The grammar with a new start symbol S' and the production S' → S in front (production 0). */
export function augment(grammar: Grammar): Grammar {
  const start = `${grammar.start}'`;
  return {
    start,
    productions: [{ head: start, body: [grammar.start] }, ...grammar.productions],
    nonterminals: [start, ...grammar.nonterminals],
    terminals: grammar.terminals,
  };
}

/** "E → E · + T". */
export function showItem(grammar: Grammar, item: Item): string {
  const p = grammar.productions[item.production]!;
  const body = [...p.body];
  body.splice(item.dot, 0, "·");
  return `${p.head} → ${body.join(" ")}`;
}

const itemKey = (item: Item) => `${item.production}.${item.dot}`;
const setKey = (items: Item[]) => items.map(itemKey).sort().join(" ");

/** The closure of a set of items: for every item with the dot before a nonterminal B, add B → · γ for every production of B. */
export function closure(grammar: Grammar, kernel: Item[]): Item[] {
  const items = [...kernel];
  const seen = new Set(items.map(itemKey));
  for (let i = 0; i < items.length; i++) {
    const { production, dot } = items[i]!;
    const symbol = grammar.productions[production]!.body[dot];
    if (symbol === undefined || !isNonterminal(grammar, symbol)) continue;
    grammar.productions.forEach((p, index) => {
      if (p.head !== symbol) return;
      const item = { production: index, dot: 0 };
      if (seen.has(itemKey(item))) return;
      seen.add(itemKey(item));
      items.push(item);
    });
  }
  return items;
}

/** GOTO(I, X): move the dot over X in every item of I that has X after it, then close. */
export function gotoSet(grammar: Grammar, items: Item[], symbol: string): Item[] {
  const moved = items.filter((item) => grammar.productions[item.production]!.body[item.dot] === symbol).map((item) => ({ production: item.production, dot: item.dot + 1 }));
  return moved.length ? closure(grammar, moved) : [];
}

export interface LR0Automaton {
  /** The augmented grammar. */
  grammar: Grammar;
  /** The canonical collection, I0 first, numbered in the order the construction finds them. */
  states: Item[][];
  /** transitions[i].get(X) is the state GOTO(Ii, X) leads to. */
  transitions: Map<string, number>[];
}

/** The canonical collection of LR(0) items: I0 = closure({S' → · S}), then GOTO of every state on every symbol, breadth first. */
export function lr0Automaton(grammar: Grammar): LR0Automaton {
  const g = augment(grammar);
  const states: Item[][] = [closure(g, [{ production: 0, dot: 0 }])];
  const index = new Map([[setKey(states[0]!), 0]]);
  const transitions: Map<string, number>[] = [];
  for (let i = 0; i < states.length; i++) {
    const out = new Map<string, number>();
    const symbols = [...new Set(states[i]!.map((item) => g.productions[item.production]!.body[item.dot]).filter((s): s is string => s !== undefined))];
    for (const symbol of symbols) {
      const target = gotoSet(g, states[i]!, symbol);
      const key = setKey(target);
      if (!index.has(key)) {
        index.set(key, states.length);
        states.push(target);
      }
      out.set(symbol, index.get(key)!);
    }
    transitions.push(out);
  }
  return { grammar: g, states, transitions };
}

/** An SLR ACTION entry: shift to a state, reduce by a production (numbered in the augmented grammar), or accept. */
export type LRAction = { kind: "shift"; state: number } | { kind: "reduce"; production: number } | { kind: "accept" };

export interface SLRTable {
  automaton: LR0Automaton;
  /** action[state].get(terminal): more than one entry is a conflict. */
  action: Map<string, LRAction[]>[];
  /** goto[state].get(nonterminal). */
  goto: Map<string, number>[];
}

/** "s5", "r3", "acc": the way the textbook writes an ACTION entry. */
export function showAction(action: LRAction): string {
  return action.kind === "shift" ? `s${action.state}` : action.kind === "reduce" ? `r${action.production}` : "acc";
}

/**
 * The SLR table: shift on a terminal the state has a transition on; reduce by A → α in a state holding A → α ·
 * on every terminal in FOLLOW(A); accept on $ in the state holding S' → S ·.
 */
export function slrTable(grammar: Grammar): SLRTable {
  const automaton = lr0Automaton(grammar);
  const g = automaton.grammar;
  const follow = followSets(grammar, firstSets(grammar).sets).sets;
  const action = automaton.states.map(() => new Map<string, LRAction[]>());
  const gotoTable = automaton.states.map(() => new Map<string, number>());
  const put = (state: number, terminal: string, entry: LRAction) => {
    const cell = action[state]!.get(terminal) ?? [];
    if (!cell.some((e) => showAction(e) === showAction(entry))) cell.push(entry);
    action[state]!.set(terminal, cell);
  };
  automaton.states.forEach((items, state) => {
    for (const [symbol, target] of automaton.transitions[state]!) {
      if (isNonterminal(g, symbol)) gotoTable[state]!.set(symbol, target);
      else put(state, symbol, { kind: "shift", state: target });
    }
    for (const item of items) {
      const p = g.productions[item.production]!;
      if (item.dot !== p.body.length) continue;
      if (item.production === 0) put(state, END, { kind: "accept" });
      else for (const t of follow.get(p.head)!) put(state, t, { kind: "reduce", production: item.production });
    }
  });
  return { automaton, action, goto: gotoTable };
}

/** The cells of an SLR table that hold two actions: a shift-reduce or reduce-reduce conflict. Empty for an SLR grammar. */
export function slrConflicts(table: SLRTable): { state: number; terminal: string; actions: LRAction[] }[] {
  return table.action.flatMap((row, state) => [...row].filter(([, cell]) => cell.length > 1).map(([terminal, actions]) => ({ state, terminal, actions })));
}

export interface LRStep extends ParseStep {
  /** The stack holds states, with the grammar symbol each was reached on (none for state 0). */
  states: number[];
  symbols: string[];
}

/**
 * The shift-reduce parser driven by an SLR table. The stack holds states; look at the top state and the next
 * token: shift pushes a state, reduce by A → β pops |β| states and pushes GOTO(top, A), accept ends.
 */
export function lrParse(table: SLRTable, tokens: string[]): LRStep[] {
  const g = table.automaton.grammar;
  const input = [...tokens, END];
  const states = [0];
  const symbols: string[] = [];
  const steps: LRStep[] = [];
  let read = 0;
  for (let guard = 0; guard < 500; guard++) {
    const state = states.at(-1)!;
    const next = input[read]!;
    const cell = table.action[state]!.get(next);
    const base = { stack: [...symbols], states: [...states], symbols: [...symbols], read, cell: { row: String(state), column: next } };
    if (!cell || cell.length !== 1) {
      steps.push({ ...base, kind: "error" });
      return steps;
    }
    const entry = cell[0]!;
    if (entry.kind === "accept") {
      steps.push({ ...base, kind: "accept" });
      return steps;
    }
    if (entry.kind === "shift") {
      steps.push({ ...base, kind: "shift", target: entry.state });
      states.push(entry.state);
      symbols.push(next);
      read++;
      continue;
    }
    const p = g.productions[entry.production]!;
    const after = states.length - p.body.length;
    const target = table.goto[states[after - 1]!]!.get(p.head)!;
    steps.push({ ...base, kind: "reduce", production: entry.production, target });
    states.length = after;
    symbols.length = after - 1;
    states.push(target);
    symbols.push(p.head);
  }
  throw new Error("The parser did not stop.");
}
