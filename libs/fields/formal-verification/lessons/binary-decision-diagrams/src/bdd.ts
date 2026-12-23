/**
 * Reduced ordered binary decision diagrams. A node asks for one variable and goes on to `low` when it is 0 and to
 * `high` when it is 1. `node` keeps both reduction rules, so two equal functions are always the same object.
 */
export interface Bdd {
  id: number;
  /** Position of the variable in the order. The two answers come after every variable. */
  level: number;
  low: Bdd | null;
  high: Bdd | null;
}

export class Diagrams {
  readonly no: Bdd = { id: 0, level: Infinity, low: null, high: null };
  readonly yes: Bdd = { id: 1, level: Infinity, low: null, high: null };
  readonly #made = new Map<string, Bdd>();

  node(level: number, low: Bdd, high: Bdd): Bdd {
    if (low === high) return low;
    const key = `${level},${low.id},${high.id}`;
    let found = this.#made.get(key);
    if (!found) this.#made.set(key, (found = { id: this.#made.size + 2, level, low, high }));
    return found;
  }

  variable(level: number): Bdd {
    return this.node(level, this.no, this.yes);
  }

  and = (a: Bdd, b: Bdd) => this.#combine(a, b, (x, y) => (x === this.no || y === this.no ? this.no : x === this.yes ? y : y === this.yes ? x : null));
  or = (a: Bdd, b: Bdd) => this.#combine(a, b, (x, y) => (x === this.yes || y === this.yes ? this.yes : x === this.no ? y : y === this.no ? x : null));

  #combine(a: Bdd, b: Bdd, known: (a: Bdd, b: Bdd) => Bdd | null, seen = new Map<string, Bdd>()): Bdd {
    const answer = known(a, b);
    if (answer) return answer;
    const key = `${a.id},${b.id}`;
    const before = seen.get(key);
    if (before) return before;
    const level = Math.min(a.level, b.level);
    const side = (of: Bdd, which: "low" | "high") => (of.level === level ? of[which]! : of);
    const result = this.node(level, this.#combine(side(a, "low"), side(b, "low"), known, seen), this.#combine(side(a, "high"), side(b, "high"), known, seen));
    seen.set(key, result);
    return result;
  }

  /** The same set with one variable turned around in every member: what flipping that switch leads to. */
  flip(of: Bdd, level: number): Bdd {
    if (of.level > level) return of;
    if (of.level === level) return this.node(level, of.high!, of.low!);
    return this.node(of.level, this.flip(of.low!, level), this.flip(of.high!, level));
  }
}

/** The nodes of a diagram, without the two answers. */
export function sizeOf(root: Bdd): number {
  const seen = new Set<Bdd>();
  const walk = (at: Bdd): void => {
    if (!at.low || seen.has(at)) return;
    seen.add(at);
    walk(at.low);
    walk(at.high!);
  };
  walk(root);
  return seen.size;
}

/** How many of the 2^variables rows give yes: the number of members of the set. */
export function countOf(root: Bdd, variables: number): number {
  const share = new Map<Bdd, number>();
  const walk = (at: Bdd): number => {
    if (!at.low) return at.id;
    const known = share.get(at);
    if (known !== undefined) return known;
    const value = (walk(at.low) + walk(at.high!)) / 2;
    share.set(at, value);
    return value;
  };
  return walk(root) * 2 ** variables;
}

/** Follows the answers in `row` from the root to yes or no. */
export function lookUp(root: Bdd, row: readonly boolean[]): boolean {
  let at = root;
  while (at.low) at = row[at.level] ? at.high! : at.low;
  return at.id === 1;
}

/** `pairs` pairs of bits, equal in at least one place: (a1 ∧ b1) ∨ (a2 ∧ b2) ∨ …, with each pair together or all a's first. */
export function pairsDiagram(pairs: number, order: "together" | "apart"): Bdd {
  const d = new Diagrams();
  let all = d.no;
  for (let i = pairs - 1; i >= 0; i--) {
    const [a, b] = order === "together" ? [2 * i, 2 * i + 1] : [i, pairs + i];
    all = d.or(all, d.and(d.variable(a), d.variable(b)));
  }
  return all;
}
