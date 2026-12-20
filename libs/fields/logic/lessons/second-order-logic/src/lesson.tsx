import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { GraphVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/logic-shared";
import { FROM, TO } from "./lesson-data";
import { REACH_SOURCE } from "./source";
import { NETWORK, recordReach } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const REACH = recordReach(NETWORK, FROM, TO);

const SORTS: [string, string, string][] = [
  ["Many-sorted", "∀s:Student ∃c:Course Enrolled(s, c)", "Each variable has a sort; Enrolled takes a student and a course"],
  ["One-sorted", "∀s (Student(s) → ∃c (Course(c) ∧ Enrolled(s, c)))", "One domain; the sorts become predicates that guard every quantifier"],
];

const SECOND_ORDER: [string, string, string][] = [
  ["Reachable", "∀X ((X(a) ∧ ∀u ∀v (X(u) ∧ E(u, v) → X(v))) → X(b))", "Every closed set that holds a holds b"],
  ["Finite domain", "Every one-to-one function from the domain to itself is onto", "A quantifier over functions"],
  ["Induction", "∀X ((X(0) ∧ ∀n (X(n) → X(n + 1))) → ∀n X(n))", "Pins down the natural numbers exactly"],
];

const PRICE: [string, string, string][] = [
  ["Completeness", "Yes", "No: no proof system proves every valid second-order sentence"],
  ["Compactness", "Yes", "No: “finite” is expressible, and compactness would refute it"],
  ["Models of arithmetic", "Many, some strange", "Exactly one, the natural numbers (categoricity)"],
  ["Checking a finite structure", "Polynomial time", "Can be exponential: X ranges over all 2ⁿ subsets"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            First-order logic has one kind of thing to talk about, and its quantifiers range over those things only. Two
            extensions are natural. <strong>Many-sorted logic</strong> gives things types, as a program does: students and
            courses, points and lines. <strong>Second-order logic</strong> lets quantifiers range over sets and relations of
            things too: “for every set X of vertices”.
          </p>
          <p>
            The first changes almost nothing: it is a convenience. The second changes almost everything: it can say what
            first-order logic cannot, and it pays for it with the theorems that made first-order logic so well behaved.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Sorts are types, and translate back into first-order logic. Quantifying over sets is real extra power, bought with
          completeness and compactness.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="sorts" step={2} title="Many-sorted logic">
        <Prose className="mb-6">
          <p>
            In a many-sorted language, each variable and each argument place has a sort, and a structure has one domain per sort.
            It reads like typed code. And it translates into ordinary logic: one domain for everything, a predicate for each
            sort, and every quantifier guarded by its sort:
          </p>
        </Prose>
        <FactTable head={["Logic", "“Every student takes some course”", "How"]} rows={SORTS} />
        <Callout kind="note" className="mt-6">
          Because of that translation, many-sorted logic keeps completeness, compactness and everything else. It is what SMT
          solvers and specification languages actually use: integers, arrays and booleans are different sorts, and a formula
          that mixes them up is rejected before any solving starts, like a type error.
        </Callout>
      </LessonSection>

      <LessonSection id="reachability" step={3} title="Quantifying over sets">
        <Prose className="mb-6">
          <p>
            A famous thing first-order logic cannot say is “b is reachable from a” in an arbitrary graph. With a quantifier over
            sets, it is one line. Watch the smallest closed set grow from {FROM}:
          </p>
        </Prose>
        <GraphVisualizer
          label={`Deciding whether ${TO} is reachable from ${FROM} with a set quantifier, step by step`}
          shape={NETWORK}
          timeline={REACH}
          strip="In X"
          code={{ source: REACH_SOURCE, lang: "typescript", label: "reachable.ts" }}
        />
        <FactTable className="mt-6" head={["Says", "In second-order logic", "How"]} rows={SECOND_ORDER} />
      </LessonSection>

      <LessonSection id="price" step={4} title="The price">
        <Prose className="mb-6">
          <p>
            With sets ranging over <em>all</em> subsets of the domain (the “full” semantics), second-order logic is too strong to
            be tamed:
          </p>
        </Prose>
        <FactTable head={["", "First-order", "Second-order"]} rows={PRICE} />
        <Callout kind="note" className="mt-6">
          The loss of compactness follows from one sentence. Write F for “the domain is finite” and σₙ for “there are at least n
          elements”. Every finite part of {"{F, σ₁, σ₂, …}"} has a model, a big enough finite one, but the whole set has none. In
          first-order logic <TextLink to="/logic/compactness">compactness</TextLink> forbids this, which is exactly why no
          first-order sentence can say F. If sets are only allowed to range over a chosen family (Henkin semantics),
          completeness comes back, together with the strange models.
        </Callout>
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            Programmers meet second-order quantifiers whenever they compute a closure: a recursive query, a reachability check, a
            dependency resolver, a garbage collector's mark phase. Each one finds the smallest set closed under a rule. Database
            theory makes this exact: first-order logic is roughly SQL without recursion, and adding a fixpoint (or monadic
            second-order quantifiers on some structures) is what lets queries follow paths of any length.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          Which properties need the extra power, and which can first-order logic define after all, is the subject of the{" "}
          <TextLink to="/logic/definability">definability</TextLink> lesson.
        </Callout>
      </LessonSection>
    </>
  );
}
