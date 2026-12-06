import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { AutomatonVisualizer, FactTable } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { MINIMAL_SHAPE, SHAPE, recordMinimalRun, recordRefinement } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const REFINE = recordRefinement();
const MERGED = recordMinimalRun("bab");

const ROUNDS: [string, string, string][] = [
  ["Start", "A = {q0, q1, q3, q4}, B = {q2}", "Accepting or not"],
  ["Group A on b", "q1 and q4 go to B, q0 and q3 stay in A", "Split: A = {q0, q3}, C = {q1, q4}"],
  ["Every group on a and b", "Each group's arrows agree", "No split: done"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A DFA built by hand, or by the subset construction, often has states that do the same job. Two states are{" "}
            <strong>equivalent</strong> when, for every possible rest of the input, either both lead to acceptance or
            neither does. Nothing the machine reads afterwards can tell them apart, so one state can do for both.
          </p>
          <p>
            Checking "every rest of the input" directly is impossible, since there are infinitely many. So work the
            other way: start by assuming everything is equivalent that might be, and <strong>split</strong> a group as
            soon as some symbol sends its members to groups already known to be different.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          States stay together only while every symbol sends them to the same group. When nothing splits any more, each
          group is one state of the smallest DFA for the language.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch the groups split">
        <Prose>
          <p>
            The badge under each state names its group. A check takes one group and one symbol and asks where each
            member's arrow lands.
          </p>
        </Prose>
        <AutomatonVisualizer
          label="Refining the groups, step by step"
          shape={SHAPE}
          timeline={REFINE}
          code={{ source: SOURCE, lang: "typescript", label: "minimize.ts" }}
        />
        <FactTable className="mt-6" head={["Check", "What happens", "Groups"]} rows={ROUNDS} />
      </LessonSection>

      <LessonSection id="merge" step={3} title="Merge each group">
        <Prose>
          <p>
            Each group becomes one state. Its arrow on a symbol goes to the group its members' arrows went to, which is
            well defined because the members agree. The group holding the start state is the new start, and groups of
            accepting states accept.
          </p>
        </Prose>
        <AutomatonVisualizer label="The minimal DFA reading bab, step by step" shape={MINIMAL_SHAPE} timeline={MERGED} />
        <Callout kind="note" className="mt-6">
          This is the same 3-state DFA the subset construction built from the NFA for "ends in ab". That is no accident:
          every regular language has exactly one smallest DFA, up to the names of its states (the Myhill–Nerode
          theorem). So minimizing two DFAs and comparing them tells you whether they accept the same language.
        </Callout>
      </LessonSection>

      <LessonSection id="practice" step={4} title="In practice">
        <Prose>
          <p>
            Before refining, drop the states the start state can never reach: they cannot affect the answer. This version
            (Moore's algorithm) can take up to <em>n</em> rounds of checks over <em>n</em> states. Hopcroft's algorithm
            reaches the same groups in <em>O</em>(<em>n</em> log <em>n</em>) time by always splitting with the smaller
            half, and it is what lexer generators and regex libraries use to shrink their tables.
          </p>
          <p>
            The same idea helps with hand-written state machines: if two states of a UI flow or a protocol handle every
            event the same way and lead to the same places, they are one state with two names, and merging them removes
            code paths to test.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
