import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { TraceVisualizer, TreeVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/formal-verification-shared";
import { SUM_SOURCE } from "./source";
import { BIG_STEP_TREE, recordBigSteps, recordSmallSteps, RUN_SHAPE } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SMALL = recordSmallSteps();
const BIG = recordBigSteps();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            What does <code>i = i++ + 1</code> do? In C, the answer is “anything at all”. In Java it adds one. Two people who
            disagree about what a line does cannot agree on whether the program is right, and a proof about it would mean nothing.
          </p>
          <p>
            So before the first proof, write down what programs mean, with no room for opinions. That is a{" "}
            <strong>semantics</strong>. The rules of chess do the same: they say what each move does to the board, and nothing else
            about the game needs explaining.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          The meaning of a statement is what it does to the state. Give one rule for each kind of statement, and every program that
          can be written has a meaning.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="small" step={2} title="One small step at a time">
        <Prose className="mb-6">
          <p>
            Our language has only assignment, <code>if</code> and <code>while</code>. This program adds up the numbers from n down
            to 1. Watch the rules run it. This style is called <strong>small-step semantics</strong>:
          </p>
        </Prose>
        <TraceVisualizer label="A program run by its rules, one small step at a time" shape={RUN_SHAPE} timeline={SMALL} code={{ source: SUM_SOURCE, lang: "typescript", label: "sum" }} codeBeside />
        <Callout kind="note" className="mt-6">
          The pair of “left to run” and “state” is called a configuration. Each rule turns one configuration into the next, so a
          program with its rules is a <TextLink to="/formal-verification/transition-systems">transition system</TextLink>. Small
          steps are the right size for concurrency, because another thread can get a turn between any two of them.
        </Callout>
      </LessonSection>

      <LessonSection id="big" step={3} title="The whole run as one tree">
        <Prose className="mb-6">
          <p>
            Often you do not care about the way, only about where it ends. <strong>Big-step semantics</strong> says it in one go:
            this statement, started in this state, ends in that one. The reason is a tree of smaller statements of the same form:
          </p>
        </Prose>
        <TreeVisualizer label="The loop as a tree of results, step by step" shape={BIG_STEP_TREE} timeline={BIG} code={{ source: SUM_SOURCE, lang: "typescript", label: "sum" }} />
        <Callout kind="tip" className="mt-6">
          An interpreter written as a recursive function is a big-step semantics that you can run. One written as a loop over a list
          of things to do is a small-step one.
        </Callout>
      </LessonSection>

      <LessonSection id="endings" step={4} title="Three ways a run can go">
        <FactTable
          head={["The run", "Example", "Small steps", "Big steps"]}
          rows={[
            ["Ends", "s = 0;", "Nothing is left to run", "There is a tree"],
            ["Never ends", "while (true) { }", "There is always a next step", "There is no tree"],
            ["Gets stuck", "x = 1 / 0;", "Something is left, but no rule fits", "There is no tree"],
          ]}
        />
        <Prose className="mt-6">
          <p>
            Big steps cannot tell the last two apart, which is a reason to prefer small steps when a program is not meant to end,
            such as a server.
          </p>
          <p>
            Real languages have to decide what happens where our rules get stuck. Java throws an exception. C calls many such cases{" "}
            <strong>undefined behavior</strong>: the standard gives the program no meaning at all, and the compiler may assume it
            never happens. A proof about a C program must therefore also show that it never gets there.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="same" step={5} title="When two programs are the same">
        <Prose>
          <p>
            With a semantics, “this rewrite is safe” becomes a claim you can prove: two programs are <strong>equivalent</strong> if
            from every state they end in the same state, or both do not end. An optimizing compiler makes thousands of such claims:
          </p>
        </Prose>
        <FactTable
          className="mt-6"
          head={["Before", "After", "Equivalent?"]}
          rows={[
            ["x = x + 1; x = x + 1;", "x = x + 2;", "Yes, for whole numbers"],
            ["x = y * 0;", "x = 0;", "For whole numbers yes. For floating point no: infinity times 0 is not 0"],
            ["while (n != 0) n = n - 1;", "n = 0;", "Only from n ≥ 0. From −1 the loop never ends"],
          ]}
        />
        <Callout kind="note" className="mt-6">
          CompCert is a C compiler with a machine-checked proof that the machine code it produces does what the semantics of the C
          source says. The proof is about two semantics, one for each language.
        </Callout>
      </LessonSection>

      <LessonSection id="styles" step={6} title="Three styles">
        <FactTable
          head={["Style", "What a program is", "Good for"]}
          rows={[
            ["Operational", "Steps, or a tree of results. Both players above", "Interpreters, concurrency"],
            ["Denotational", "A mathematical function from states to states", "Equivalence, reasoning about parts"],
            ["Axiomatic", "What you can prove about it: if this holds before, that holds after", "Proving programs right"],
          ]}
        />
        <Prose className="mt-6">
          <p>
            They describe the same thing. The third style is <TextLink to="/formal-verification/hoare-logic">Hoare logic</TextLink>,
            the next lesson. Its rules are trusted because each one can be proved from the operational rules you just saw.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
