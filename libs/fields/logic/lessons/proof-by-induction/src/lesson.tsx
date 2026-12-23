import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TreeVisualizer } from "@cs/visualization";
import { FactTable, TruthTableVisualizer } from "@cs/logic-shared";
import { TREE } from "./lesson-data";
import { COUNT_SOURCE, SUM_SOURCE } from "./source";
import { recordSum, recordTree, SUM_TABLE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SUM = recordSum();
const TREE_RUN = recordTree(TREE);

const PROBLEMS: [string, string, string][] = [
  ["No base case", "“n = n + 1”: if n − 1 = n, add 1 to both sides and n = n + 1. The step is fine.", "Check the smallest case. Here 0 = 1 is false, so nothing ever starts."],
  ["The step skips a case", "“All horses in a group have one color”: remove one horse, then another, and the two groups overlap. With 2 horses they do not.", "Try the step on the first case after the base."],
  ["Examples instead of a step", "n² + n + 41 is prime for every n from 0 to 39. At n = 40 it is 41 × 41.", "No number of checked cases replaces the step."],
  ["The claim is too weak", "“The sum is some square number”: knowing the last sum is a square does not say what the next one is.", "Prove more. “The sum is n²” gives the step something to use."],
];

const KINDS: [string, string, string][] = [
  ["Ordinary", "The claim for n − 1", "Loops and counters, recursion on n − 1"],
  ["Strong", "The claim for every smaller number", "Divide and conquer: merge sort calls itself on halves, not on n − 1"],
  ["Structural", "The claim for every part", "Trees, lists, formulas, programs: anything built from smaller pieces"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            You want to be sure a function is right for <em>every</em> input, and there is no end of inputs. Testing covers the
            ones you tried. Induction covers all of them with two short arguments, like a row of dominoes: the first one falls,
            and each one that falls knocks over the next. You never have to watch them all.
          </p>
          <p>
            The first argument is the <strong>base case</strong>: the claim holds for the smallest input. The second is the{" "}
            <strong>inductive step</strong>: <em>if</em> it holds for one input, it holds for the next. The “if” part, the claim
            you are allowed to use, is the <strong>induction hypothesis</strong>.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Prove the smallest case, and prove that each case follows from smaller ones. Then no case is left out, because each one
          is reached from the base in finitely many steps.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="numbers" step={2} title="Watch it climb the numbers">
        <Prose className="mb-6">
          <p>
            1 = 1, 1 + 3 = 4, 1 + 3 + 5 = 9. It looks as if the first n odd numbers always add up to n². Here is why they do. The
            code is the same argument: the function's base case is the proof's, and its recursive call is the hypothesis.
          </p>
        </Prose>
        <TruthTableVisualizer
          label="Proving that the first n odd numbers add up to n², step by step"
          shape={SUM_TABLE}
          timeline={SUM}
          code={{ source: SUM_SOURCE, lang: "typescript", label: "sum-of-odds.ts" }}
        />
        <Callout kind="note" className="mt-6">
          Using the hypothesis is not assuming what you want to prove. The step proves an implication, “if P(n − 1) then P(n)”,
          and says nothing about whether P(n − 1) is true. The base case is what sets the chain going.
        </Callout>
      </LessonSection>

      <LessonSection id="structures" step={3} title="Trees, lists and anything made of parts">
        <Prose className="mb-6">
          <p>
            Induction does not need numbers. It needs things built from smaller things of the same kind. A tree is a leaf, or a
            node with smaller trees below it, so prove the claim for a leaf, and prove that joining two trees that satisfy it gives
            a tree that does. This is <strong>structural induction</strong>. The note under each node counts leaves : inner nodes.
          </p>
        </Prose>
        <TreeVisualizer
          label="Proving that a tree has one more leaf than inner nodes, step by step"
          shape={TREE}
          timeline={TREE_RUN}
          strip="Proved"
          code={{ source: COUNT_SOURCE, lang: "typescript", label: "count.ts" }}
        />
        <Prose className="mt-6">
          <p>What changes from one kind of induction to another is only what the hypothesis lets you use:</p>
        </Prose>
        <FactTable className="mt-6" head={["Induction", "You may use", "Fits"]} rows={KINDS} />
      </LessonSection>

      <LessonSection id="wrong" step={4} title="When it goes wrong">
        <Prose>
          <p>Most broken inductions break in one of four ways:</p>
        </Prose>
        <FactTable className="mt-6" head={["Problem", "Example", "What to do"]} rows={PROBLEMS} />
        <Callout kind="tip" className="mt-6">
          The last row is the surprising one: a <em>stronger</em> claim can be <em>easier</em> to prove, because the step gets to
          assume it. Finding the right strengthening is most of the work in proving programs correct.
        </Callout>
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            You already do this when you trust a recursive call. “Assume <code>count(tree.left)</code> is right; is the line that
            uses it right?” is the inductive step, and it is why you can write recursion without tracing every call. Check two
            things: the base case is right, and every call is on something smaller. If a call is not smaller, the proof has no
            bottom, and neither does the program.
          </p>
          <p>
            A loop is the same thing written sideways. The claim that holds before every round is a{" "}
            <TextLink to="/algorithms/loop-invariants">loop invariant</TextLink>, and proving it is an induction on the number of
            rounds. In logic, induction on the length of a proof shows that the{" "}
            <TextLink to="/logic/soundness-and-completeness">calculus is sound</TextLink>, and induction on formulas shows that a
            fact about ¬, ∧ and ∨ holds for every formula you can build from them.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
