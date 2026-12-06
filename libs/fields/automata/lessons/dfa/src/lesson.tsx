import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { AutomatonVisualizer, FactTable } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { DFA, MACHINE, recordRun } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const ACCEPT = recordRun("1100");
const REJECT = recordRun("111");

const PARTS: [string, string, string][] = [
  ["Q", "The states", "r0, r1, r2"],
  ["Σ", "The alphabet: the symbols the input is made of", "0, 1"],
  ["δ", "The transition function: from a state, on a symbol, to exactly one state", "the table below"],
  ["q₀", "The start state", "r0"],
  ["F", "The accepting states", "r0"],
];

const TABLE = DFA.states.map((state) => [
  `${state === DFA.start ? "→ " : ""}${state}${DFA.accept.includes(state) ? " (accepting)" : ""}`,
  DFA.delta[state]!["0"]!,
  DFA.delta[state]!["1"]!,
]);

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A turnstile is locked until you pay, then unlocked until you walk through. It does not remember how many
            people came before you or what time it is. All it knows is which of two <strong>states</strong> it is in,
            and each thing that happens (a coin, a push) moves it to a state that depends only on the state it was in
            and what happened.
          </p>
          <p>
            A <strong>deterministic finite automaton</strong> (DFA) is that idea, aimed at strings. It reads the input
            one symbol at a time, left to right, following one arrow per symbol. When the input runs out it answers yes
            if it stopped in an <strong>accepting state</strong>, and no otherwise. The set of strings it says yes to is
            its <strong>language</strong>.
          </p>
          <p>
            The example below accepts the binary numbers that are multiples of 3. It cannot store the number, which
            could be a million bits long. It does not need to: it only keeps the remainder so far, and there are only
            three remainders.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A DFA has a fixed, finite number of states and no other memory. Whatever it needs to know about the part of the
          input it has read must fit in which state it is in.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="watch" step={2} title="Watch it read a number">
        <Prose>
          <p>
            State r<em>K</em> means "the bits so far make a number that leaves remainder <em>K</em>". Reading a bit
            doubles the number and adds the bit, so the remainder goes from <em>K</em> to (2<em>K</em> + bit) mod 3,
            and that is exactly where each arrow points.
          </p>
        </Prose>
        <AutomatonVisualizer
          label="The DFA reading 1100, step by step"
          shape={MACHINE}
          timeline={ACCEPT}
          code={{ source: SOURCE, lang: "typescript", label: "multiple-of-3.ts" }}
        />
      </LessonSection>

      <LessonSection id="parts" step={3} title="The five parts">
        <Prose>
          <p>
            Formally, a DFA is five things, written (Q, Σ, δ, q₀, F). The picture and the code above are both just ways
            of writing them down.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Part", "What it is", "In the example"]} rows={PARTS} />
        <Prose className="mt-6">
          <p>
            The transition function is easiest to read as a table: one row per state, one column per symbol, and
            exactly one entry in every cell. That last rule is what <em>deterministic</em> means: there is never a
            choice, and never a missing arrow.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["State", "on 0", "on 1"]} rows={TABLE} />
      </LessonSection>

      <LessonSection id="reject" step={4} title="When it says no">
        <Prose>
          <p>
            A DFA never gets stuck and never loops: it takes exactly one step per symbol, so it always stops after
            reading the whole input, and the state it stops in is the answer. Here it reads 111, which is 7.
          </p>
        </Prose>
        <AutomatonVisualizer label="The DFA reading 111, step by step" shape={MACHINE} timeline={REJECT} />
        <Callout kind="tip" className="mt-6">
          Designing a DFA is deciding what to remember. Ask: "after reading part of the input, what do I need to know to
          finish the job?" Each different answer is a state. If the honest answer is "the whole thing so far", no DFA
          exists for that language.
        </Callout>
      </LessonSection>

      <LessonSection id="code" step={5} title="Where DFAs show up">
        <Prose>
          <p>
            Every regular expression you compile becomes a finite automaton, and the fast engines (RE2, Rust's{" "}
            <code>regex</code>, lexer generators like Flex) run it as a DFA: one table lookup per character, so the time
            is linear in the input with no backtracking. Tokenizers, network protocol handlers, UI flows ("idle,
            loading, error, done") and game AI are DFAs written by hand, usually as a <code>switch</code> on the current
            state.
          </p>
          <p>
            A string of length <em>n</em> takes exactly <em>n</em> steps, and the machine uses the same small memory
            however long the input is. That is the strength of a DFA, and also its limit: with finitely many states,
            some languages are out of reach, which the pumping lemma lesson proves.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
