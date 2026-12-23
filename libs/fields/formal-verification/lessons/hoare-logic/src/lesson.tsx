import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/formal-verification-shared";
import { OUTLINE_SHAPE, recordLoop, recordSwap } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SWAP = recordSwap();
const LOOP = recordLoop();

const RULES: [string, string, string][] = [
  ["Assignment", "{Q with e for x}  x = e  {Q}", "To know something about the new x, know it about e before"],
  ["Sequence", "{P} S {R} and {R} T {Q} give {P} S; T {Q}", "What holds after one line holds before the next"],
  ["If", "{P ∧ c} S {Q} and {P ∧ ¬c} T {Q} give {P} if (c) S else T {Q}", "Prove both branches, each knowing which way the test went"],
  ["While", "{I ∧ c} S {I} gives {I} while (c) S {I ∧ ¬c}", "If a round keeps I, then so do all rounds together"],
  ["Consequence", "P → P', {P'} S {Q'} and Q' → Q give {P} S {Q}", "You may know more before, and promise less after"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A recipe that says “beat the eggs” assumes you have eggs, and promises beaten eggs. If the promise of each step is what
            the next one assumes, the whole recipe works, and you can check that without cooking.
          </p>
          <p>
            Tony Hoare did this for programs in 1969. Write what is true before a piece of code (its <strong>precondition</strong>{" "}
            P), the code S, and what is true after it (its <strong>postcondition</strong> Q):
          </p>
          <p>
            <code>{"{P} S {Q}"}</code>
          </p>
          <p>
            This is a <strong>Hoare triple</strong>. It says: if P is true and S runs and ends, then Q is true. For example,{" "}
            <code>{"{x > 0} x = x + 1; {x > 1}"}</code>.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          There is one rule for each kind of statement. Put a claim between every two lines, check each line with its own rule, and
          you have proved the program without running it.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="assignment" step={2} title="Assignment reads backwards">
        <Prose className="mb-6">
          <p>
            These three lines swap two numbers without a third variable. Do they, really? The rule for assignment surprises most
            people, because it goes from the end to the start:
          </p>
        </Prose>
        <TraceVisualizer label="A swap proved from the last line to the first, step by step" shape={OUTLINE_SHAPE} timeline={SWAP} />
        <Callout kind="note" className="mt-6">
          Why not forwards? The tempting rule “after x = e, it is true that x = e” is wrong. After <code>x = x + 1</code> it would say
          that x equals x + 1. The e speaks about the old x and the claim about the new one, and going backwards keeps them apart.
        </Callout>
      </LessonSection>

      <LessonSection id="rules" step={3} title="The rules">
        <FactTable head={["Statement", "Rule", "In words"]} rows={RULES.map(([name, rule, words]) => [name, <code key={name}>{rule}</code>, words])} />
        <Prose className="mt-6">
          <p>
            Every rule but two is copying. The rule for <code>while</code> needs an invariant, which you have to find. The rule of
            consequence needs a proof that one claim gives another, which is logic and arithmetic with no program in it.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="loop" step={4} title="Proving a loop">
        <Prose className="mb-6">
          <p>
            Here is a complete proof of a loop. If the word <TextLink to="/algorithms/loop-invariants">loop invariant</TextLink> is
            new to you, read that lesson first. This is the same argument, with nothing left to trust:
          </p>
        </Prose>
        <TraceVisualizer label="A loop proved right with its invariant, step by step" shape={OUTLINE_SHAPE} timeline={LOOP} />
        <Callout kind="tip" className="mt-6">
          The invariant needs both halves. With <code>r = m*i</code> alone, every round is still fine, but at the end you know only
          that i is <em>at least</em> n, and the last step fails. When a proof does not close, the invariant is often too weak.
        </Callout>
      </LessonSection>

      <LessonSection id="total" step={5} title="What if the loop never ends?">
        <Prose>
          <p>
            A triple says nothing about programs that run forever: <code>{"{true} while (true) { } {1 = 2}"}</code> is a valid one.
            This is called <strong>partial correctness</strong>. For <strong>total correctness</strong> you also show that the
            program ends. Find a <strong>variant</strong>, a whole number that every round makes smaller and that cannot go below
            zero. Here <code>n - i</code> does it: i goes up by one every round, and inside the loop i &lt; n.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="using" step={6} title="Where you meet it">
        <Prose>
          <ul>
            <li>
              <strong>Contracts.</strong> “Requires” and “ensures” in Eiffel, Ada SPARK and Dafny are preconditions and
              postconditions. A caller checks the first and relies on the second, and never needs to read the body.
            </li>
            <li>
              <strong>Assertions.</strong> An <code>assert</code> between two lines is a claim from a proof outline, checked while
              the program runs instead of before.
            </li>
            <li>
              <strong>Pointers.</strong> If two names can mean the same object, writing through one changes what is true about the
              other, and the assignment rule breaks. <strong>Separation logic</strong> repairs it by saying which parts of memory do
              not overlap. The analyzer Infer, made at Facebook, grew out of it.
            </li>
          </ul>
          <p>
            Filling in the claims backwards was so mechanical that a computer can do it. That is the next lesson:{" "}
            <TextLink to="/formal-verification/weakest-preconditions">weakest preconditions</TextLink>.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
