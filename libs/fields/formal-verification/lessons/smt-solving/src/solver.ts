/**
 * A small SMT solver for "difference logic": facts of the form `left - right ≤ most`. Two solvers that know nothing
 * of each other's work: `sat` picks which facts are true, `difference` looks for numbers that make them all true.
 */
export interface Fact {
  id: string;
  /** As written in the lesson, such as "a+3 ≤ b". */
  text: string;
  left: string;
  right: string;
  most: number;
}

/** A fact's id, with "¬" in front when it must be false. */
export type Literal = string;
export const not = (literal: Literal): Literal => (literal.startsWith("¬") ? literal.slice(1) : `¬${literal}`);

/**
 * Backtracking search for a choice that makes every clause true, trying "make this literal true" first. Stops as soon
 * as every clause has a true literal, so facts nobody needs are left out. Returns the facts made true.
 */
export function sat(clauses: readonly (readonly Literal[])[]): string[] | null {
  const chosen = new Map<string, boolean>();
  const nameOf = (literal: Literal) => literal.replace("¬", "");
  const isTrue = (literal: Literal) => chosen.get(nameOf(literal)) === !literal.startsWith("¬");
  const search = (): boolean => {
    const open = clauses.filter((clause) => !clause.some(isTrue));
    if (open.length === 0) return true;
    if (open.some((clause) => clause.every((literal) => chosen.has(nameOf(literal))))) return false;
    const literal = open[0]!.find((l) => !chosen.has(nameOf(l)))!;
    for (const value of [!literal.startsWith("¬"), literal.startsWith("¬")]) {
      chosen.set(nameOf(literal), value);
      if (search()) return true;
    }
    chosen.delete(nameOf(literal));
    return false;
  };
  return search() ? [...chosen].filter(([, value]) => value).map(([name]) => name).sort() : null;
}

export type TheoryAnswer = { values: Record<string, number>; clash?: undefined } | { values?: undefined; clash: Fact[] };

/**
 * Bellman-Ford on the graph with an arrow from `right` to `left` of length `most` for every fact. Shortest distances
 * are numbers that satisfy all of them. A circle with a negative total means the facts on it cannot all be true.
 * `zero` is the variable that stands for the number 0.
 */
export function difference(facts: readonly Fact[], zero = "0"): TheoryAnswer {
  const names = [...new Set([zero, ...facts.flatMap((fact) => [fact.left, fact.right])])];
  const at: Record<string, number> = Object.fromEntries(names.map((name) => [name, 0]));
  const by: Record<string, Fact> = {};
  let changed: string | null = null;
  for (let round = 0; round <= names.length; round++) {
    changed = null;
    for (const fact of facts) {
      if (at[fact.right]! + fact.most >= at[fact.left]!) continue;
      at[fact.left] = at[fact.right]! + fact.most;
      by[fact.left] = fact;
      changed = fact.left;
    }
    if (!changed) return { values: Object.fromEntries(names.map((name) => [name, at[name]! - at[zero]!])) };
  }
  // Something still changed after every round it could take: walk back until we are surely on the circle.
  let on = changed!;
  for (let i = 0; i < names.length; i++) on = by[on]!.right;
  const clash: Fact[] = [];
  let name = on;
  do {
    clash.unshift(by[name]!);
    name = by[name]!.right;
  } while (name !== on);
  return { clash };
}

/** Whether numbers satisfy a fact. */
export const satisfies = (fact: Fact, values: Readonly<Record<string, number>>) => values[fact.left]! - values[fact.right]! <= fact.most;

/* ─────────────────────────── The lesson's puzzle ───────────────────── */

/** Two print jobs, one printer. a and b are the minutes at which they start; A takes 3 minutes, B takes 2. */
export const FACTS: readonly Fact[] = [
  { id: "p", text: "a+3 ≤ b", left: "a", right: "b", most: -3 },
  { id: "q", text: "b+2 ≤ a", left: "b", right: "a", most: -2 },
  { id: "r", text: "b ≤ 2", left: "b", right: "0", most: 2 },
  { id: "s", text: "a ≥ 0", left: "0", right: "a", most: 0 },
  { id: "t", text: "b ≥ 0", left: "0", right: "b", most: 0 },
];
export const CLAUSES: readonly (readonly Literal[])[] = [["p", "q"], ["r"], ["s"], ["t"]];
export const factsOf = (ids: readonly string[]) => FACTS.filter((fact) => ids.includes(fact.id));

export type SolveEvent = { kind: "chosen"; facts: string[] } | { kind: "clash"; facts: string[] } | { kind: "values"; values: Record<string, number> } | { kind: "none" };

/** The loop of the lesson, reporting what it does. */
export function solve(start: readonly (readonly Literal[])[], on: (event: SolveEvent) => void = () => {}): Record<string, number> | null {
  const clauses = [...start];
  for (;;) {
    const chosen = sat(clauses);
    if (!chosen) {
      on({ kind: "none" });
      return null;
    }
    on({ kind: "chosen", facts: chosen });
    const answer = difference(factsOf(chosen));
    if (answer.values) {
      on({ kind: "values", values: answer.values });
      return answer.values;
    }
    const ids = answer.clash.map((fact) => fact.id);
    on({ kind: "clash", facts: ids });
    clauses.push(ids.map(not));
  }
}
