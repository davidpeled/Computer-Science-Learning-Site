import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { DiagramVisualizer } from "@cs/visualization";
import { AutomatonVisualizer, FactTable } from "@cs/automata-shared";
import { DECIDE_SOURCE, DOVETAIL_SOURCE, SEARCH_SOURCE } from "./source";
import { DECIDER_SHAPE, SEARCHER_SHAPE } from "./machines";
import { recordDecider, recordDovetail, recordSearcher } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SEARCH = recordSearcher("000");
const DECIDE = recordDecider("000");
const DOVETAIL = recordDovetail("000");

const OUTCOMES: [string, string, string][] = [
  ["Accept", "It enters acc and stops", "Yes, and you find out"],
  ["Reject", "It enters rej and stops", "No, and you find out"],
  ["Loop", "It never enters either", "No, but you never find out: at every moment it might still accept"],
];

const LANGUAGES: [string, string, string, string][] = [
  ["0ⁿ1ⁿ, and every regular or context-free language", "Yes", "Yes", "Yes"],
  ["A_DFA: does this DFA accept w?", "Yes", "Yes", "Yes"],
  ["A_TM: does this Turing machine accept w?", "No", "Yes: run it and wait", "No"],
  ["HALT: does this Turing machine stop on w?", "No", "Yes: run it and wait", "No"],
  ["The complement of A_TM: does M not accept w?", "No", "No", "Yes"],
  ["E_TM: does M accept no string at all?", "No", "No", "Yes"],
  ["EQ_TM: do two machines accept the same strings?", "No", "No", "No"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A finite automaton always stops: it reads its input once and answers. A Turing machine can move back and
            forth as long as it likes, so a run ends in one of three ways. It accepts, it rejects, or it runs forever.
          </p>
          <p>
            Imagine asking a friend to check a long proof. If they come back with "it is correct" or "line 40 is wrong",
            you have your answer. If they are still reading a week later, you do not know whether they are almost done
            or lost in a loop. That third outcome splits the languages a machine can handle in two.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Outcome", "What the machine does", "What you learn"]} rows={OUTCOMES} />
        <Prose className="mt-6">
          <p>
            A machine <strong>recognizes</strong> a language when it accepts exactly the strings in it. On a string
            outside, it may reject or it may loop. A machine <strong>decides</strong> a language when it recognizes it
            and also stops on every input: it is a <strong>decider</strong>. A language is <strong>decidable</strong> if
            some machine decides it, and <strong>recognizable</strong> (also called recursively enumerable) if some
            machine recognizes it.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A recognizer only has to say yes to the strings in the language. A decider has to say no to the others, in
          finite time. That one demand is the line between what computers can and cannot settle.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="recognizer" step={2} title="A recognizer that never says no">
        <Prose>
          <p>
            This machine looks for a 1. On any string with a 1 it accepts, and on any string without one it walks off the
            end of the input and keeps walking over blanks. It recognizes "contains a 1", but it does not decide it. Here
            it runs on 000.
          </p>
        </Prose>
        <AutomatonVisualizer
          label="A recognizer for strings with a 1, running on 000, step by step"
          shape={SEARCHER_SHAPE}
          timeline={SEARCH}
          code={{ source: SEARCH_SOURCE, lang: "typescript", label: "search.ts" }}
        />
      </LessonSection>

      <LessonSection id="decider" step={3} title="Turning it into a decider">
        <Prose>
          <p>
            For this language the fix is easy: the first blank means the input is over, so a machine that has not seen a 1
            by then never will. Take out the rule for blanks, and the missing rule sends the machine to reject.
          </p>
        </Prose>
        <AutomatonVisualizer
          label="A decider for strings with a 1, running on 000, step by step"
          shape={DECIDER_SHAPE}
          timeline={DECIDE}
          code={{ source: DECIDE_SOURCE, lang: "typescript", label: "decide.ts" }}
        />
        <Callout kind="note" className="mt-6">
          The fix worked because the machine could tell, at a known moment, that the answer would never be yes. For A_TM
          (does machine M accept w?), the obvious recognizer runs M on w and waits. When M loops, no moment ever tells you
          to give up: that is the halting problem, and no fix exists.
        </Callout>
      </LessonSection>

      <LessonSection id="both" step={4} title="Two recognizers make a decider">
        <Prose>
          <p>
            A language is <strong>co-recognizable</strong> when its complement (every string not in it) is recognizable.
            If both a language and its complement have recognizers, you can decide it: run the two side by side, one move
            of each in turn. Every string is in one or the other, so one of them accepts eventually, and its answer is
            yours. Running them in turns matters: running the first one to the end could take forever.
          </p>
        </Prose>
        <DiagramVisualizer
          label="Deciding with two recognizers in turns, step by step"
          timeline={DOVETAIL}
          code={{ source: DOVETAIL_SOURCE, lang: "typescript", label: "dovetail.ts" }}
        />
        <KeyIdea className="mt-6">
          Decidable means recognizable and co-recognizable. So A_TM, which is recognizable but not decidable, has a
          complement that is not even recognizable: no machine can confirm that M will never accept w.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="map" step={5} title="Where languages land">
        <Prose>
          <p>
            Every language falls somewhere in this table. The questions about finite automata and grammars are decidable.
            Most questions about what a Turing machine does are not, and the next lessons show how to prove it: by
            reductions, and all at once with Rice's theorem.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Language", "Decidable", "Recognizable", "Co-recognizable"]} rows={LANGUAGES} />
        <Callout kind="tip" className="mt-6">
          In practice, "recognizable" is "you can confirm a yes by finding it": a test that fails, a counterexample, a
          proof found by search, a program that stops. Tools that do this (fuzzers, model checkers, proof search) have a
          time budget because they can wait forever on a no.
        </Callout>
      </LessonSection>
    </>
  );
}
