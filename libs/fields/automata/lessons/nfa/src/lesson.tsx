import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { AutomatonVisualizer, FactTable } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { EITHER, EITHER_SHAPE, ENDS_AB, ENDS_AB_SHAPE, recordRun } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const GUESS = recordRun(ENDS_AB, "abab");
const FREE = recordRun(EITHER, "ab");

const COMPARE: [string, string, string][] = [
  ["Arrows per state and symbol", "Exactly one", "Any number, including none"],
  ["ε-arrows (move without reading)", "No", "Yes"],
  ["Accepts when", "The one path ends in an accepting state", "At least one path does"],
  ["Run it by", "Following one state", "Following a set of states"],
  ["Size for the same language", "Up to 2ⁿ states", "n states"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Imagine checking whether a word ends in "ab" while reading it left to right, without being allowed to look
            ahead. Each time you see an a, you cannot know yet whether it is the a of the final "ab". A{" "}
            <strong>nondeterministic</strong> machine does not have to know: it may guess, and it is right if{" "}
            <em>any</em> of its guesses leads to an accepting state.
          </p>
          <p>
            An NFA is a DFA with the rules relaxed. A state may have several arrows for the same symbol, or none (that
            guess just dies), and <strong>ε-arrows</strong> that move without reading anything. That makes NFAs much
            easier to design: here, three states and three arrows say "anything, then a, then b".
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          An NFA accepts a string if some sequence of choices ends in an accepting state. To run one, do not choose:
          keep the set of every state it could be in.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it follow every guess">
        <Prose>
          <p>
            Guessing sounds like magic, but simulating it is plain bookkeeping. Instead of one current state there is a
            current <em>set</em>, and each symbol moves every state in it along every matching arrow.
          </p>
        </Prose>
        <AutomatonVisualizer
          label="The NFA reading abab, step by step"
          shape={ENDS_AB_SHAPE}
          timeline={GUESS}
          code={{ source: SOURCE, lang: "typescript", label: "nfa.ts" }}
        />
      </LessonSection>

      <LessonSection id="epsilon" step={3} title="Free moves: ε">
        <Prose>
          <p>
            An ε-arrow (ε is the empty string) can be taken at any moment without reading a symbol. It is how NFAs glue
            smaller machines together: this one accepts a*b or ab*, by starting in s and stepping for free into the
            start of each half. So after every step the set is widened with everything reachable by ε-arrows alone, its{" "}
            <strong>ε-closure</strong>.
          </p>
        </Prose>
        <AutomatonVisualizer label="An NFA with ε-moves reading ab, step by step" shape={EITHER_SHAPE} timeline={FREE} />
      </LessonSection>

      <LessonSection id="power" step={4} title="No more powerful than a DFA">
        <Prose>
          <p>
            Guessing does not let an NFA recognize anything a DFA cannot. The set of states it could be in is itself
            one of finitely many sets, so a DFA can use each set as one state. That is the subset construction, the
            next lesson. The price is size: an NFA with <em>n</em> states may need up to 2<sup>n</sup> DFA states.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["", "DFA", "NFA"]} rows={COMPARE} />
        <Callout kind="tip" className="mt-6">
          Regex engines face this choice. Backtracking engines (PCRE, JavaScript, Java) try one guess at a time and back
          up when it fails, which can take exponential time on patterns like (a|a)*b. Engines like RE2 and Rust's regex
          follow the set of states, as above, so the time stays linear in the input.
        </Callout>
      </LessonSection>
    </>
  );
}
