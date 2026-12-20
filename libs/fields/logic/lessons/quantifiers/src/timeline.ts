import { createRecorder, type Timeline, type VizMark } from "@cs/visualization";
import { defineTruthTable, lineOf, truthCellKey, truthTableFrame, type TruthCell, type TruthTableFrame, type TruthTableShape } from "@cs/logic-shared";
import { FACTS, PULLS, REVIEWED, REVIEWERS, USERS, type Pull, type Reviewer, type User } from "./lesson-data";
import { EVERY_SOURCE } from "./source";

const line = (needle: string) => lineOf(EVERY_SOURCE, needle);
export const EVERY_LINES = {
  start: line("function everyAdminHasMfa"),
  check: line("const ok = !x.admin || x.mfa;"),
  counterexample: line("if (!ok) return x;"),
  none: line("return null; // no counterexample"),
} as const;

export type Facts = Record<User, { admin: boolean; mfa: boolean }>;

/** One row per user: x, Admin(x), Mfa(x), and the formula under the quantifier. */
export const FACTS_TABLE: TruthTableShape = defineTruthTable(
  [
    { id: "x", label: "x", input: true },
    { id: "admin", label: "Admin(x)" },
    { id: "mfa", label: "Mfa(x)" },
    { id: "body", label: "Admin(x) → Mfa(x)" },
  ],
  USERS.length,
);

export const bodyOf = (facts: Facts, user: User) => !facts[user].admin || facts[user].mfa;

/** The table's values for `facts`, every cell filled. */
export const factsValues = (facts: Facts): TruthCell[][] => USERS.map((user) => [user, facts[user].admin, facts[user].mfa, bodyOf(facts, user)]);

/** The first user for whom Admin(x) → Mfa(x) fails, or null. */
export const counterexample = (facts: Facts): User | null => USERS.find((user) => !bodyOf(facts, user)) ?? null;

/**
 * Checks ∀x (Admin(x) → Mfa(x)) the way the code does: one element at a time, stopping at the first
 * counterexample.
 *
 * Marks: focus = the element being checked; settled = an element the claim holds for; change = the counterexample;
 * dim = elements never looked at.
 */
export function recordEvery(facts: Facts = FACTS): Timeline<TruthTableFrame> {
  const values = factsValues(facts);
  const rec = createRecorder<TruthTableFrame>();
  // A checked row marks its element and its verdict, not its data: the F of a non-admin is not a failure.
  const checked: Record<string, VizMark> = {};
  const shown = (upTo: number) => values.map((row, r) => (r <= upTo ? row : [row[0]!, row[1]!, row[2]!, null]));

  rec.step(
    truthTableFrame(FACTS_TABLE, { values: shown(-1), columnMarks: { body: "accent" } }),
    `The claim: ∀x (Admin(x) → Mfa(x)), “for every user x, if x is an admin, x has two-factor sign-in”. The domain is the ${USERS.length} users, and the claim is true only if the formula after ∀x holds for each one of them.`,
    EVERY_LINES.start,
  );

  for (const [r, user] of USERS.entries()) {
    const ok = bodyOf(facts, user);
    const { admin, mfa } = facts[user];
    const why = admin ? (mfa ? `${user} is an admin and has two-factor sign-in.` : `${user} is an admin without two-factor sign-in.`) : `${user} is not an admin, so the implication holds whatever Mfa(${user}) is.`;
    rec.step(
      truthTableFrame(FACTS_TABLE, { values: shown(r), columnMarks: { body: "accent" }, rowMarks: { [r]: "focus" }, cellMarks: { ...checked, [truthCellKey(r, "body")]: ok ? "settled" : "change" } }),
      `x = ${user}: ${why} Admin(${user}) → Mfa(${user}) is ${ok ? "T" : "F"}.`,
      EVERY_LINES.check,
    );
    if (!ok) {
      const rest = Object.fromEntries(USERS.map((_, i) => i).filter((i) => i > r).map((i) => [i, "dim" as VizMark]));
      rec.step(
        truthTableFrame(FACTS_TABLE, { values: shown(r), columnMarks: { body: "accent" }, rowMarks: rest, cellMarks: { ...checked, [truthCellKey(r, "x")]: "change", [truthCellKey(r, "body")]: "change" }, verdict: { holds: false, text: `False: ${user} is a counterexample` } }),
        `One element where the formula fails is enough to make ∀ false, so the check stops here without looking at ${USERS.slice(r + 1).join(" or ") || "anyone else"}. ${user} is a counterexample.`,
        EVERY_LINES.counterexample,
      );
      return rec.done();
    }
    checked[truthCellKey(r, "x")] = "settled";
    checked[truthCellKey(r, "body")] = "settled";
  }

  rec.step(
    truthTableFrame(FACTS_TABLE, { values, columnMarks: { body: "accent" }, cellMarks: checked, verdict: { holds: true, text: "True for every x" } }),
    `No counterexample: the formula holds for all ${USERS.length} users, so the claim is true in this domain. To be sure of a ∀, you have to look at every element.`,
    EVERY_LINES.none,
  );
  return rec.done();
}

/** Reviews as a grid: one row per pull request x, one column per person y. */
export const REVIEW_TABLE: TruthTableShape = defineTruthTable(
  [{ id: "x", label: "x", input: true }, ...REVIEWERS.map((person) => ({ id: person, label: person }))],
  PULLS.length,
  "∃y Reviewed(y, x)",
);

export const reviewed = (y: Reviewer, x: Pull) => REVIEWED[x].includes(y);
const reviewersOf = (x: Pull) => REVIEWERS.filter((y) => reviewed(y, x));

/**
 * Checks ∀x ∃y Reviewed(y, x) (every pull request was reviewed by someone), row by row, then ∃y ∀x Reviewed(y, x)
 * (someone reviewed every pull request), column by column, on the same grid.
 *
 * Marks: focus = the row or column being checked; settled = a witness, or a row that passes; change = a gap
 * that makes a column fail.
 */
export function recordNested(): Timeline<TruthTableFrame> {
  const values: TruthCell[][] = PULLS.map((x) => [x, ...REVIEWERS.map((y) => reviewed(y, x))]);
  const rec = createRecorder<TruthTableFrame>();
  const notes: Record<number, string> = {};
  // A row that passes marks its pull request and its witnesses, not its F cells.
  const passed: Record<string, VizMark> = {};

  rec.step(
    truthTableFrame(REVIEW_TABLE, { values }),
    `Reviewed(y, x) means “person y reviewed pull request x”. Each row is a pull request x, each column a person y. Two claims use this same predicate with the quantifiers in different orders.`,
  );

  for (const [r, x] of PULLS.entries()) {
    const witness = reviewersOf(x)[0]!;
    notes[r] = `yes: ${reviewersOf(x).join(", ")}`;
    rec.step(
      truthTableFrame(REVIEW_TABLE, { values, rowMarks: { [r]: "focus" }, cellMarks: { ...passed, [truthCellKey(r, witness)]: "settled" }, notes: { ...notes } }),
      r === 0
        ? `First claim, ∀x ∃y Reviewed(y, x): every pull request was reviewed by someone. Each row needs one T. x = ${x}: ${witness} reviewed it, so y = ${witness} is a witness.`
        : `x = ${x}: reviewed by ${reviewersOf(x).join(" and ")}. One witness is enough for ∃y.`,
    );
    passed[truthCellKey(r, "x")] = "settled";
    for (const y of reviewersOf(x)) passed[truthCellKey(r, y)] = "settled";
  }
  rec.step(
    truthTableFrame(REVIEW_TABLE, { values, cellMarks: passed, notes: { ...notes }, verdict: { holds: true, text: "∀x ∃y Reviewed(y, x) is true" } }),
    `Every row has a T, so ∀x ∃y Reviewed(y, x) is true. The witness changes from row to row: ∃y comes after ∀x, so y may depend on x.`,
  );

  for (const y of REVIEWERS) {
    const missing = PULLS.filter((x) => !reviewed(y, x));
    const cellMarks = Object.fromEntries(PULLS.map((x, r) => [truthCellKey(r, y), (reviewed(y, x) ? "settled" : "change") as VizMark]));
    rec.step(
      truthTableFrame(REVIEW_TABLE, { values, columnMarks: { [y]: "focus" }, cellMarks, notes: { ...notes } }),
      `${y === REVIEWERS[0] ? "Second claim, ∃y ∀x Reviewed(y, x): one person reviewed every pull request. Now a whole column has to be T. " : ""}y = ${y} did not review ${missing.join(" or ")}, so this column fails.`,
    );
  }
  rec.step(
    truthTableFrame(REVIEW_TABLE, { values, notes: { ...notes }, verdict: { holds: false, text: "∃y ∀x Reviewed(y, x) is false" } }),
    `No column is all T, so ∃y ∀x Reviewed(y, x) is false. Same predicate, same data, quantifiers swapped, opposite answer. ∃y ∀x is the stronger claim: it needs one y that works for every x at once.`,
  );
  return rec.done();
}
