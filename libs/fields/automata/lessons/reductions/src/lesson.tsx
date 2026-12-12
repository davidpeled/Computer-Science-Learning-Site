import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { recordChain, recordHaltingToAcceptance } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const HALTING = recordHaltingToAcceptance();
const CHAIN = recordChain();

const DIRECTION: [string, string][] = [
  ["B is decidable", "A is decidable: translate, then ask B's decider"],
  ["A is undecidable", "B is undecidable: the usual way to prove a new problem impossible"],
  ["B is recognizable", "A is recognizable"],
  ["A is not recognizable", "B is not recognizable"],
  ["A is decidable, or B is undecidable", "Nothing at all: the arrow points the wrong way for that"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            You want to know whether a number is even, and all you have is a calculator that only says whether a number is
            divisible by 4. Double the number first: 2n is divisible by 4 exactly when n is even. You have{" "}
            <strong>reduced</strong> one question to another: a simple translation turns every question of the first kind
            into a question of the second kind with the same answer.
          </p>
          <p>
            Formally, A <strong>reduces</strong> to B (written A ≤ B) when some program f, which always stops, turns
            every input w into an input f(w) such that w is in A exactly when f(w) is in B. Then a decider for B gives a
            decider for A: run f, then ask B.
          </p>
          <p>
            Computability uses it backwards. If A is already known to be undecidable, and A ≤ B, then B cannot be
            decidable either, or it would hand you a decider for A. One impossible problem, the halting problem, becomes
            the source of all the others.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A ≤ B means "B is at least as hard as A". To prove B impossible, reduce a problem already known to be impossible
          to B: from the known one, to the new one.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch halting reduce to acceptance">
        <Prose>
          <p>
            The halting problem lesson proved that no program can decide whether a program stops. Now take a question that
            looks easier: does program M <em>accept</em> input w? Suppose a decider for it existed, and watch it turn into a
            decider for halting.
          </p>
        </Prose>
        <DiagramVisualizer
          label="Reducing the halting problem to acceptance, step by step"
          timeline={HALTING}
          code={{ source: SOURCE, lang: "typescript", label: "halts-from-accepts.ts" }}
        />
        <Callout kind="note" className="mt-6">
          The translation never runs M. It only builds the text of a new program, which always finishes. That is what
          makes it a legal reduction: if f itself could loop, it would not be a decider for anything.
        </Callout>
      </LessonSection>

      <LessonSection id="direction" step={3} title="Which way the arrow points">
        <Prose>
          <p>The most common mistake with reductions is pointing them the wrong way. If A ≤ B, here is what follows:</p>
        </Prose>
        <FactTable className="mt-6" head={["If you know…", "…then from A ≤ B"]} rows={DIRECTION} />
        <Callout kind="warn" className="mt-6">
          Reducing your new problem to the halting problem proves nothing about your problem: everything recognizable
          reduces to halting, including easy problems. The arrow must go from the halting problem to yours.
        </Callout>
      </LessonSection>

      <LessonSection id="chain" step={4} title="One impossible problem leads to many">
        <Prose>
          <p>
            Once acceptance is known to be undecidable, it can play the role halting just played. Each arrow is a
            reduction, and each one builds a machine whose behavior depends on whether M accepts w.
          </p>
        </Prose>
        <DiagramVisualizer label="A chain of reductions from the halting problem, step by step" timeline={CHAIN} />
      </LessonSection>

      <LessonSection id="code" step={5} title="Reductions in your work">
        <Prose>
          <p>
            The same arrow drives complexity theory. NP-completeness proofs are reductions that must run in polynomial
            time: SAT ≤ your problem means your problem is at least as hard as SAT. And it works forwards too: compilers,
            package managers and schedulers reduce their problems to SAT or to integer programming on purpose, so a
            general solver can do the work.
          </p>
          <p>
            It is also a quick sanity check for a feature request. "Warn if this plugin ever sends user data anywhere"?
            Write a plugin that runs some program M and sends data only if M stops. A perfect warning would decide halting,
            so the real tool has to approximate.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
