import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { Stage, TreeVisualizer } from "@cs/visualization";
import { apply, defineTruthTable, FactTable, show, truthTableFrame, TruthTableViewStatic, type BinaryOp } from "@cs/logic-shared";
import { RULE, RULE_ENV } from "./lesson-data";
import { EVALUATE_SOURCE } from "./source";
import { formulaShape, recordEvaluate } from "./timeline";
import { YourTurn } from "./your-turn";

/** Recorded once when the lesson module loads, not on every render. */
const RULE_SHAPE = formulaShape(RULE);
const EVALUATE = recordEvaluate(RULE, RULE_ENV);

/** Every connective on the same four rows: computed with `apply`, the evaluator's own table. */
const OPS: BinaryOp[] = ["and", "or", "implies", "iff"];
const SYMBOLS: Record<BinaryOp, string> = { and: "p ∧ q", or: "p ∨ q", implies: "p → q", iff: "p ↔ q" };
const CONNECTIVES = defineTruthTable(
  [{ id: "p", label: "p", input: true }, { id: "q", label: "q", input: true }, { id: "not", label: "¬p" }, ...OPS.map((op) => ({ id: op, label: SYMBOLS[op] }))],
  4,
);
const ROWS = [
  [false, false],
  [false, true],
  [true, false],
  [true, true],
] as const;
const CONNECTIVES_FRAME = truthTableFrame(CONNECTIVES, {
  values: ROWS.map(([p, q]) => [p, q, !p, ...OPS.map((op) => apply(op, p, q))]),
  columnMarks: { implies: "accent" },
  cellMarks: { "2:implies": "change" },
});

const NAMES: [string, string, string, string][] = [
  ["¬p", "not p", "!p", "Flips the value"],
  ["p ∧ q", "p and q", "p && q", "True only when both are"],
  ["p ∨ q", "p or q (or both)", "p || q", "False only when both are"],
  ["p → q", "if p then q", "!p || q", "False only when p is true and q is false"],
  ["p ↔ q", "p if and only if q", "p === q", "True when both have the same value"],
];

const READINGS: [string, string][] = [
  ["If it rains, the ground is wet", "rain → wet"],
  ["The ground is wet if it rains", "rain → wet (the condition comes after if)"],
  ["It rains only if the ground is wet", "rain → wet (only if points the other way)"],
  ["Rain is enough for a wet ground", "rain → wet (a sufficient condition is on the left)"],
  ["A wet ground is needed for rain", "rain → wet (a necessary condition is on the right)"],
  ["Unless the ground is wet, it is not raining", "¬wet → ¬rain, which says the same thing"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A <strong>proposition</strong> is a statement that is either true or false, with nothing in between: “the user is
            an admin”, “the file is locked”, “3 is greater than 2”. A question (“is it locked?”) or a command (“lock it”) is
            not one, and neither is “x is large” until you say what x is and what large means.
          </p>
          <p>
            Logic does not care what a proposition says, only whether it is true. So it gives each one a short name, a{" "}
            <strong>variable</strong> such as p, q or locked, and builds bigger statements from smaller ones with a handful of{" "}
            <strong>connectives</strong>: not, and, or, implies, if and only if. Every if statement you have written is one of
            these formulas, and every boolean in your code is a proposition.
          </p>
          <p>
            That makes propositional logic a <strong>formal language</strong>, like a programming language and unlike English.
            Natural languages are ambiguous (“you may have tea or coffee” usually means not both) and their grammar is learned,
            not written down. A formal language has a precise <em>grammar</em>, which says which strings of symbols are formulas,
            and a precise <em>meaning</em>, which says when a formula is true. Keeping the two apart, syntax and semantics, is
            the thread of the whole field.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A formula's value depends only on the values of its variables. Know whether each variable is true or false, and the
          connectives tell you, mechanically, whether the whole formula is.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="connectives" step={2} title="The five connectives">
        <Prose>
          <p>
            Each connective is defined by a table: one row per combination of its inputs, and the output in that row. T is
            true and F is false. Here are all five, side by side:
          </p>
        </Prose>
        <Stage className="mt-6 flex items-center justify-center">
          <TruthTableViewStatic shape={CONNECTIVES} frame={CONNECTIVES_FRAME} />
        </Stage>
        <FactTable className="mt-6" head={["Symbol", "Read as", "In code", "Rule of thumb"]} rows={NAMES} />
        <Callout kind="note" className="mt-6">
          The marked cell is the one that surprises people: p → q is <em>true</em> when p is false, whatever q is. Read p → q
          as a promise, “if p, then q”. The only way to break it is for p to happen and q not to. If p never happens, the
          promise was kept. This is why a rule like “every admin can delete” is true in a system with no admins.
        </Callout>
      </LessonSection>

      <LessonSection id="evaluate" step={3} title="A formula is a tree">
        <Prose className="mb-6">
          <p>
            A document's access rule says: you may edit it if you are an admin, or if you own it and it is not locked. As a
            formula, that is {show(RULE)}. Like any expression in code, it is a tree, and the brackets decide its shape. To
            find its value, start at the leaves and work up. Here the reader owns an unlocked document but is not an admin:
          </p>
        </Prose>
        <TreeVisualizer
          label={`Evaluating ${show(RULE)}, step by step`}
          shape={RULE_SHAPE}
          timeline={EVALUATE}
          strip="Done"
          code={{ source: EVALUATE_SOURCE, lang: "typescript", label: "evaluate.ts" }}
        />
      </LessonSection>

      <LessonSection id="your-turn" step={4} title="Your turn: flip the variables">
        <Prose className="mb-6">
          <p>
            Type a formula and switch its variables between T and F. Every node shows its value, so you can see which part of
            the formula decides the answer. Try locking the document, then making the reader an admin.
          </p>
        </Prose>
        <YourTurn />
      </LessonSection>

      <LessonSection id="implication" step={5} title="Reading implication">
        <Prose>
          <p>
            English has many ways to say p → q, and the order of the words is not always the order of the arrow. The condition
            after “if” goes on the left; the condition after “only if” goes on the right:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["English", "Formula"]} rows={READINGS} />
        <Callout kind="tip" className="mt-6">
          Two statements look like p → q and are not the same. The <strong>converse</strong>, q → p (“if the ground is wet, it
          rained”), can be false while p → q is true: a sprinkler wets the ground too. The <strong>contrapositive</strong>, ¬q →
          ¬p, always has the same value as p → q. The{" "}
          <TextLink to="/logic/truth-tables">truth tables lesson</TextLink> shows how to check claims like these for every
          row at once.
        </Callout>
      </LessonSection>

      <LessonSection id="using" step={6} title="Using it well">
        <Prose>
          <p>
            Programming languages have the same connectives, with one difference: <code>&amp;&amp;</code> and{" "}
            <code>||</code> <strong>short-circuit</strong>. a &amp;&amp; b does not evaluate b when a is false, and a || b
            does not when a is true, because the answer is already known. That changes nothing about the value, but it means{" "}
            <code>user &amp;&amp; user.isAdmin</code> never reads a property of null. The evaluator above always looks at both
            sides, which is what the logic says; your code only looks at what it needs.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Most languages have no → operator. Write p → q as <code>!p || q</code>, and p ↔ q as <code>p === q</code> for
          booleans. A long condition is easier to read, test and change when each proposition gets a name first:{" "}
          <code>const canEdit = isAdmin || (isOwner &amp;&amp; !isLocked)</code>.
        </Callout>
      </LessonSection>
    </>
  );
}
