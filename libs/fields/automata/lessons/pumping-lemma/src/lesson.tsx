import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { AutomatonVisualizer, FactTable, PumpingGame } from "@cs/automata-shared";
import { isAnBn } from "./pumping";
import { GAME_P, GAME_S, NO_MACHINE, SHAPE, recordGame, recordLoop } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const LOOP = recordLoop();
const GAME = recordGame();

/** The reader's pumped string, counted: what pumping a's alone unbalances. */
const countAB = (s: string) => `${[...s].filter((c) => c === "a").length} a's and ${[...s].filter((c) => c === "b").length} b's`;

const MOVES: [string, string, string][] = [
  ["1. Opponent", "Picks the pumping length p", "Any p at all: you must win for every one"],
  ["2. You", "Pick a string s in L with |s| ≥ p", "Choose it so every split is bad (here aᵖbᵖ)"],
  ["3. Opponent", "Splits s = xyz with |xy| ≤ p and |y| ≥ 1", "Any such split: you must handle all of them"],
  ["4. You", "Pick i ≥ 0 with x yⁱ z not in L", "If you always can, L is not regular"],
];

const EXAMPLES: [string, string, string][] = [
  ["aⁿbⁿ", "aᵖbᵖ", "y is all a's: pumping unbalances the count"],
  ["Balanced parentheses", "(ᵖ)ᵖ", "The same argument: y is all ('s"],
  ["Palindromes over {a, b}", "aᵖbaᵖ", "y is a's before the b: pumping breaks the symmetry"],
  ["aⁿ with n a square", "aᵖ²", "Pumping adds at most p a's, less than the gap to the next square"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A DFA's only memory is which of its finitely many states it is in. Feed it a string longer than its number of
            states and it must visit some state twice, so part of the string took it round a loop. A loop can be taken
            again, or skipped, and the machine ends in the same place. So in a regular language, every long enough
            string has a piece in the first few symbols that can be repeated or removed without leaving the language.
          </p>
          <p>
            That is the <strong>pumping lemma</strong>. It is used backwards: find a language where some long string{" "}
            <em>cannot</em> be pumped, and no finite automaton can recognize it.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          If L is regular, there is a p such that every s in L with |s| ≥ p splits as s = xyz, with |xy| ≤ p and y not
          empty, so that x yⁱ z is in L for every i ≥ 0.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="loop" step={2} title="Why long strings loop">
        <AutomatonVisualizer label="A DFA going round a loop, step by step" shape={SHAPE} timeline={LOOP} />
      </LessonSection>

      <LessonSection id="game" step={3} title="The game: aⁿbⁿ is not regular">
        <Prose>
          <p>
            The lemma's "there is a p, for every s, there is a split, for every i" reads best as a game against an
            opponent who claims L is regular. You win by showing that some pumped string falls out of L. If you can win
            whatever the opponent does, L is not regular.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Turn", "Move", "Note"]} rows={MOVES} />
        <div className="mt-6">
          <AutomatonVisualizer label="The pumping game for aⁿbⁿ, step by step" shape={NO_MACHINE} timeline={GAME} />
        </div>
      </LessonSection>

      <LessonSection id="your-turn" step={4} title="Your turn: try to escape">
        <Prose>
          <p>
            Play the opponent. s = aaaabbbb and p = 4, so x and y must fit in the first 4 symbols. Pick any split and any
            i, and see whether the pumped string stays in aⁿbⁿ.
          </p>
        </Prose>
        <div className="mt-6">
          <PumpingGame kind="regular" word={GAME_S} p={GAME_P} inLanguage={isAnBn} count={countAB} />
        </div>
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <FactTable head={["Language", "Pick s =", "Why every split fails"]} rows={EXAMPLES} />
        <Callout kind="warn" className="mt-6">
          The lemma only works one way. A language that can be pumped is not necessarily regular, so it can never prove a
          language <em>is</em> regular: for that, build a DFA, an NFA or a regex for it.
        </Callout>
        <Prose className="mt-6">
          <p>
            This is why a regex cannot check balanced brackets or match an HTML tag with its closing tag: those need to
            count without limit, and a finite automaton cannot. A parser with a stack can, which is where context-free
            languages begin.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
