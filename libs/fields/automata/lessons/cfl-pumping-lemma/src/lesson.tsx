import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { AutomatonVisualizer, FactTable, PumpingGame } from "@cs/automata-shared";
import { countABC, isAnBnCn } from "./languages";
import { GAME_P, GAME_S, NO_MACHINE, recordGame, recordTree } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const TREE = recordTree();
const GAME = recordGame();

const MOVES: [string, string, string][] = [
  ["1. Opponent", "Picks the pumping length p", "Any p at all: you must win for every one"],
  ["2. You", "Pick a string s in L with |s| ≥ p", "Choose it so every short window is bad (here aᵖbᵖcᵖ)"],
  ["3. Opponent", "Splits s = uvxyz with |vxy| ≤ p and |vy| ≥ 1", "The window vxy may sit anywhere in s"],
  ["4. You", "Pick i ≥ 0 with u vⁱ x yⁱ z not in L", "If you always can, L is not context-free"],
];

const COMPARE: [string, string, string][] = [
  ["Cut s into", "x y z", "u v x y z"],
  ["Pump", "y alone", "v and y together"],
  ["Where", "|xy| ≤ p: in the first p symbols", "|vxy| ≤ p: a window anywhere"],
  ["Comes from", "A state repeated on the DFA's run", "A variable repeated on a path of the parse tree"],
];

const EXAMPLES: [string, string, string][] = [
  ["aⁿbⁿcⁿ", "aᵖbᵖcᵖ", "The window touches at most two letters; the third count falls behind"],
  ["ww (a string twice)", "aᵖbᵖaᵖbᵖ", "The window is too short to change both copies the same way"],
  ["aⁿ with n a square", "aᵖ²", "Pumping adds at most p a's, less than the gap to the next square"],
  ["aⁱbʲcᵏ with i < j < k", "aᵖbᵖ⁺¹cᵖ⁺²", "Pump up to break j < k, or down to break i < j"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A pushdown automaton has a stack, so it beats the regular pumping lemma: aⁿbⁿ is context-free. But one stack
            can only match one thing at a time. To show that some language is beyond every grammar and every PDA, use
            the same trick as for regular languages, one level up.
          </p>
          <p>
            For a DFA, a long string forces a repeated state. For a grammar, a long string forces a tall parse tree, and
            a tall tree repeats a variable on some path down. The part the upper copy makes around the lower copy, one
            piece on each side, can be repeated or removed.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          If L is context-free, there is a p such that every s in L with |s| ≥ p splits as s = uvxyz, with |vxy| ≤ p and
          vy not empty, so that u vⁱ x yⁱ z is in L for every i ≥ 0.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="tree" step={2} title="Why long strings pump">
        <AutomatonVisualizer label="A repeated variable in a parse tree, step by step" shape={NO_MACHINE} timeline={TREE} />
        <FactTable className="mt-6" head={["", "Regular pumping lemma", "Context-free pumping lemma"]} rows={COMPARE} />
      </LessonSection>

      <LessonSection id="game" step={3} title="The game: aⁿbⁿcⁿ is not context-free">
        <Prose>
          <p>
            The game is the one from the regular pumping lemma with two pumped pieces instead of one. The opponent
            claims L is context-free and picks the split; you win by pumping some string out of L.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Turn", "Move", "Note"]} rows={MOVES} />
        <div className="mt-6">
          <AutomatonVisualizer label="The pumping game for aⁿbⁿcⁿ, step by step" shape={NO_MACHINE} timeline={GAME} />
        </div>
      </LessonSection>

      <LessonSection id="your-turn" step={4} title="Your turn: try to escape">
        <Prose>
          <p>
            Play the opponent. s = aaabbbccc and p = 3, so v, x and y together are at most 3 symbols, and you choose where
            they start. Pick any split and any i, and see whether the pumped string stays in aⁿbⁿcⁿ.
          </p>
        </Prose>
        <div className="mt-6">
          <PumpingGame kind="context-free" word={GAME_S} p={GAME_P} inLanguage={isAnBnCn} count={countABC} />
        </div>
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <FactTable head={["Language", "Pick s =", "Why every split fails"]} rows={EXAMPLES} />
        <Callout kind="warn" className="mt-6">
          Like the regular one, this lemma only works one way: it can prove a language is <em>not</em> context-free,
          never that it is. For that, write a grammar or build a PDA.
        </Callout>
        <Prose className="mt-6">
          <p>
            ww, a string followed by a copy of itself, is the shape of "declare a name, then use the same name". That is
            why no grammar can check that every variable is declared before use: compilers parse with a grammar, then
            check names and types in a separate pass with a symbol table. Recognizing aⁿbⁿcⁿ takes more than one stack,
            which is where Turing machines begin.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
