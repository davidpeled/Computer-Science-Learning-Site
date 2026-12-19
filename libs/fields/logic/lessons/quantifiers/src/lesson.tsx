import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { Stage, type VizMark } from "@cs/visualization";
import { FactTable, truthCellKey, truthTableFrame, TruthTableViewStatic, TruthTableVisualizer } from "@cs/logic-shared";
import { FACTS, USERS } from "./lesson-data";
import { EVERY_SOURCE } from "./source";
import { FACTS_TABLE, factsValues, recordEvery, recordNested, REVIEW_TABLE } from "./timeline";
import { YourTurn } from "./your-turn";

/** Recorded once when the lesson module loads, not on every render. */
const EVERY = recordEvery();
const NESTED = recordNested();

/** ∃x (Admin(x) ∧ ¬Mfa(x)): the same table, read for a witness. */
const WITNESS_FRAME = truthTableFrame(FACTS_TABLE, {
  values: factsValues(FACTS),
  rowMarks: Object.fromEntries(USERS.map((user, r) => [r, (FACTS[user].admin && !FACTS[user].mfa ? "focus" : "dim") as VizMark])),
  cellMarks: Object.fromEntries(USERS.map((user, r) => [truthCellKey(r, "body"), (FACTS[user].admin && !FACTS[user].mfa ? "change" : "dim") as VizMark])),
  verdict: { holds: true, text: "∃x (Admin(x) ∧ ¬Mfa(x)) is true: Cy" },
});

const PARTS: [string, string, string][] = [
  ["Domain", "The things x can stand for", "The users in a table, the items of an array"],
  ["Predicate", "A statement about x that is true or false once x is chosen: Admin(x)", "A function returning a boolean: isAdmin(user)"],
  ["Relation", "A predicate of two or more things: Reviewed(y, x)", "A join table, a Set of pairs"],
  ["∀x F", "F holds for every x in the domain", "users.every(F), SQL NOT EXISTS (… NOT F)"],
  ["∃x F", "F holds for at least one x", "users.some(F), SQL EXISTS (… F)"],
];

const NEGATIONS: [string, string, string][] = [
  ["¬∀x F", "∃x ¬F", "Not everyone passed: someone failed"],
  ["¬∃x F", "∀x ¬F", "Nobody failed: everyone did not fail"],
  ["¬∀x (A → B)", "∃x (A ∧ ¬B)", "Not every admin has MFA: some admin lacks it"],
  ["¬∀x ∃y F", "∃x ∀y ¬F", "Not every PR has a reviewer: some PR has no reviewer at all"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Propositional logic treats “every admin has two-factor sign-in” as one indivisible variable, true or false. It cannot
            see inside it, so it cannot tell you that the statement fails because of one user called Cy. <strong>First-order
            logic</strong> (or predicate logic) opens the statement up. It talks about the elements of a <strong>domain</strong>{" "}
            (the users), <strong>predicates</strong> that are true or false of each element (Admin(x), Mfa(x)), and two{" "}
            <strong>quantifiers</strong>:
          </p>
          <ul>
            <li>
              ∀x, “for all x”: what follows holds for every element.
            </li>
            <li>
              ∃x, “there exists an x”: what follows holds for at least one element.
            </li>
          </ul>
          <p>So the claim becomes ∀x (Admin(x) → Mfa(x)): for every user, if they are an admin, they have two-factor sign-in.</p>
        </Prose>
        <KeyIdea className="mt-6">
          ∀ is a big “and” over the domain and ∃ a big “or”. To refute a ∀, find one counterexample; to prove an ∃, find one
          witness. In code, they are <code>every</code> and <code>some</code>.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="parts" step={2} title="The parts">
        <FactTable head={["Part", "Means", "In code"]} rows={PARTS} />
        <Callout kind="note" className="mt-6">
          Notice the → inside ∀ and the ∧ inside ∃. “Every admin has MFA” is ∀x (Admin(x) → Mfa(x)): users who are not admins
          satisfy it automatically. Writing ∀x (Admin(x) ∧ Mfa(x)) instead says that everyone is an admin with MFA, a much
          stronger and different claim. For ∃ it is the other way: “some admin lacks MFA” is ∃x (Admin(x) ∧ ¬Mfa(x)).
        </Callout>
      </LessonSection>

      <LessonSection id="every" step={3} title="Checking “for all”">
        <Prose className="mb-6">
          <p>
            On a finite domain, a computer checks ∀ by trying each element in turn. Each row of the table is one choice of x, and
            the last column is the formula after ∀x for that x:
          </p>
        </Prose>
        <TruthTableVisualizer
          label="Checking ∀x (Admin(x) → Mfa(x)) on four users, step by step"
          shape={FACTS_TABLE}
          timeline={EVERY}
          code={{ source: EVERY_SOURCE, lang: "typescript", label: "every-admin-has-mfa.ts" }}
        />
      </LessonSection>

      <LessonSection id="negation" step={4} title="Negating a quantifier">
        <Prose>
          <p>
            “It is not true that every admin has MFA” means “some admin does not have MFA”. Pushing ¬ through a quantifier flips
            it, ∀ to ∃ and back, just as De Morgan's laws flip ∧ and ∨. Here is the negated claim on the same data. It is true,
            and Cy, the counterexample of the ∀, is its witness:
          </p>
        </Prose>
        <Stage className="mt-6 flex items-center justify-center">
          <TruthTableViewStatic shape={FACTS_TABLE} frame={WITNESS_FRAME} />
        </Stage>
        <FactTable className="mt-6" head={["Negated", "Same as", "In words"]} rows={NEGATIONS} />
      </LessonSection>

      <LessonSection id="nested" step={5} title="The order of quantifiers">
        <Prose className="mb-6">
          <p>
            With two variables, the order of the quantifiers changes the meaning. ∀x ∃y: for each x, some y (it may be a
            different y each time). ∃y ∀x: one y that works for every x. A team where every pull request got a review is not
            the same as a team with one person who reviewed everything:
          </p>
        </Prose>
        <TruthTableVisualizer label="Checking ∀x ∃y Reviewed(y, x), then ∃y ∀x Reviewed(y, x), step by step" shape={REVIEW_TABLE} timeline={NESTED} />
        <Callout kind="tip" className="mt-6">
          The two orders are related one way only. If ∃y ∀x F is true, ∀x ∃y F is true too (the one y is a witness for every x),
          but not the other way round, as the grid shows. Mixing them up is a classic bug in specifications: “for every request
          there is a server that handles it” does not promise one server handles them all.
        </Callout>
      </LessonSection>

      <LessonSection id="your-turn" step={6} title="Your turn: change the data">
        <Prose className="mb-6">
          <p>
            Switch who is an admin and who has two-factor sign-in. The claim and its negation always have opposite values. Try
            removing every admin: what does “every admin has MFA” say about a team with no admins?
          </p>
        </Prose>
        <YourTurn />
      </LessonSection>

      <LessonSection id="using" step={7} title="Using it well">
        <Prose>
          <p>
            A ∀ over an empty domain is true, because there is no counterexample, and an ∃ over an empty domain is false. Code
            agrees: <code>[].every(f)</code> is <code>true</code> and <code>[].some(f)</code> is <code>false</code>. That is
            usually what you want (“all zero items in the cart are in stock”) and occasionally a bug, when an empty list should
            have been an error.
          </p>
          <p>
            On a finite domain, a quantifier is just a loop. On an infinite one (all integers, all strings, all programs) no loop
            can check every element. First-order logic in general is undecidable: no algorithm can tell, for every formula,
            whether it is valid. That is the same wall as the{" "}
            <TextLink to="/complexity/halting-problem">halting problem</TextLink>, and it is why provers for first-order logic
            may search forever.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Quantifiers are everywhere in specifications: property-based tests (“for all inputs, sort returns a sorted list”),
          database constraints (“every order has a customer” is a foreign key), and access policies (“there exists a role that
          grants this permission”). Writing the rule as a formula first makes its counterexample easy to search for.
        </Callout>
      </LessonSection>
    </>
  );
}
