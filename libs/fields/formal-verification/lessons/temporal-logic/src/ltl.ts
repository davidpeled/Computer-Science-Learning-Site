/** Linear temporal logic on runs that end in a circle, which is every run a finite system needs to show. */
export type Ltl =
  | { op: "atom"; name: string }
  | { op: "not"; of: Ltl }
  | { op: "next"; of: Ltl }
  | { op: "eventually"; of: Ltl }
  | { op: "always"; of: Ltl }
  | { op: "and"; left: Ltl; right: Ltl }
  | { op: "implies"; left: Ltl; right: Ltl }
  | { op: "until"; left: Ltl; right: Ltl };

export const atom = (name: string): Ltl => ({ op: "atom", name });
export const eventually = (of: Ltl): Ltl => ({ op: "eventually", of });
export const always = (of: Ltl): Ltl => ({ op: "always", of });
export const implies = (left: Ltl, right: Ltl): Ltl => ({ op: "implies", left, right });

/** What is true at each moment. After the last one the run goes on at `back`, for ever. */
export interface Run {
  moments: readonly (readonly string[])[];
  back: number;
}

/** Whether a formula holds at each moment of the run. */
export function check(formula: Ltl, run: Run): boolean[] {
  const { moments, back } = run;
  const after = (i: number) => (i + 1 < moments.length ? i + 1 : back);
  /** Start from the goal and go backwards while `hold` lets us. The circle may need a second round. */
  const reach = (goal: readonly boolean[], hold: readonly boolean[]) => {
    const result = [...goal];
    for (let round = 0; round < 2; round++) for (let i = moments.length - 1; i >= 0; i--) result[i] ||= hold[i]! && result[after(i)]!;
    return result;
  };
  if (formula.op === "atom") return moments.map((facts) => facts.includes(formula.name));
  if (formula.op === "until") return reach(check(formula.right, run), check(formula.left, run));
  if (formula.op === "eventually") return reach(check(formula.of, run), moments.map(() => true));
  if (formula.op === "always") return check({ op: "eventually", of: { op: "not", of: formula.of } }, run).map((value) => !value);
  if (formula.op === "not") return check(formula.of, run).map((value) => !value);
  if (formula.op === "next") {
    const of = check(formula.of, run);
    return of.map((_, i) => of[after(i)]!);
  }
  const [left, right] = [check(formula.left, run), check(formula.right, run)];
  return left.map((value, i) => (formula.op === "and" ? value && right[i]! : !value || right[i]!));
}
