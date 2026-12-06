import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { AutomatonVisualizer, FactTable } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { NAMES, NFA, SHAPE, recordConstruction } from "./timeline";
import { toDfa } from "./subset";

/** Recorded once when the lesson module loads, not on every render. */
const BUILD = recordConstruction();
const DFA = toDfa(NFA);

const TABLE = DFA.states.map((set) => [
  `${set === DFA.start ? "→ " : ""}${NAMES[set]} = {${set.replace(/,/g, ", ")}}${DFA.accept.includes(set) ? " (accepting)" : ""}`,
  NAMES[DFA.delta[set]!.a!]!,
  NAMES[DFA.delta[set]!.b!]!,
]);

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Running an NFA means tracking the <em>set</em> of states it could be in. Watch that set while the NFA reads
            any input, and notice two things: the next set depends only on the current set and the symbol, and there
            are only finitely many sets. Those are exactly the rules of a DFA.
          </p>
          <p>
            So build a DFA whose states <em>are</em> those sets. Its start state is the set the NFA starts in, its arrow
            on a symbol goes to the set the NFA would move to, and a set accepts if it contains an accepting NFA state.
            The DFA does in one step what the NFA simulation does in one step, so they accept the same strings.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Every NFA has a DFA that accepts the same language: its states are sets of NFA states. Nondeterminism adds
          convenience, not power.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch the DFA get built">
        <Prose>
          <p>
            Only build the sets the NFA can actually reach. Start from the start set, and keep a to-do list: for each set
            on it and each symbol, compute where the NFA goes. A set seen for the first time becomes a new DFA state and
            joins the list. When the list is empty, the DFA is complete.
          </p>
        </Prose>
        <AutomatonVisualizer
          label="The subset construction, step by step"
          shape={SHAPE}
          timeline={BUILD}
          code={{ source: SOURCE, lang: "typescript", label: "to-dfa.ts" }}
        />
      </LessonSection>

      <LessonSection id="table" step={3} title="The result as a table">
        <Prose>
          <p>
            Every cell is filled and holds exactly one state, so this is a DFA. With ε-arrows the recipe is the same: take
            the ε-closure of the start state, and the ε-closure after every move, as the code does.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["DFA state", "on a", "on b"]} rows={TABLE} />
        <Callout kind="note" className="mt-6">
          If no NFA state can move on a symbol, the set is empty. The empty set becomes a <strong>dead state</strong>: not
          accepting, with every arrow looping back to itself. Once there, the DFA can never accept.
        </Callout>
      </LessonSection>

      <LessonSection id="cost" step={4} title="What it costs">
        <Prose>
          <p>
            Here 3 NFA states gave 3 DFA states, but an NFA with <em>n</em> states has 2<sup>n</sup> sets, and some
            languages need nearly all of them. "The 10th symbol from the end is a" takes an NFA of 11 states and a DFA of
            1,024, because the DFA must remember the last 10 symbols.
          </p>
          <p>
            Tools pick their side of that trade. Lexer generators such as Flex build the whole DFA ahead of time, since a
            language's tokens rarely blow up and table lookups are fast. Regex engines such as RE2 build DFA states
            lazily, only the sets the input actually reaches, and fall back to simulating the NFA if too many appear.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
