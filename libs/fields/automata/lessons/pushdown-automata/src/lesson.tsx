import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { AutomatonVisualizer, FactTable } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { MACHINE, recordRun } from "./timeline";
import { YourTurn } from "./your-turn";

/** Recorded once when the lesson module loads, not on every render. */
const ACCEPT = recordRun("aabb");

const GRAMMAR_TO_PDA: [string, string, string][] = [
  ["Start", "Push $, then the start variable S", "The stack holds what is still to be matched"],
  ["A variable A on top", "Pop A, push the right side of one of A's rules", "Guess which rule: this is where nondeterminism helps"],
  ["A terminal a on top", "Read a from the input and pop it", "The guess is checked against the real input"],
  ["$ on top", "Pop it and accept, if the input is used up", "Everything the grammar promised was read"],
];

const LADDER: [string, string, string][] = [
  ["Finite automaton (DFA, NFA)", "Its state only", "Regular: regexes, tokens, a's then b's"],
  ["Deterministic PDA", "State and a stack, never guessing", "Most programming languages (LL and LR parsers)"],
  ["Pushdown automaton", "State and a stack, guessing freely", "Context-free: aⁿbⁿ, palindromes, nested brackets"],
  ["Turing machine", "State and a tape it can rewrite", "Anything computable, aⁿbⁿcⁿ included"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A finite automaton forgets everything except which state it is in, so it cannot check that a string has as
            many b's as a's: there are more counts than states. Give it a stack of plates. It can put a plate on top
            (push), take the top one off (pop) and look at the top one, and the stack can grow as high as it needs. That
            machine is a <strong>pushdown automaton</strong>, or PDA.
          </p>
          <p>
            Every arrow of a PDA says three things: the symbol it reads, the symbol it pops off the top of the stack,
            and the symbol it pushes. Any of them can be ε, nothing. <code>a,ε→A</code> reads an a, pops nothing and
            pushes an A; <code>b,A→ε</code> reads a b only when an A is on top, and pops it.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          A pushdown automaton is an NFA with a stack. The stack lets it count and match nested pairs, which is exactly
          what a finite automaton cannot do.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="run" step={2} title="Reading aⁿbⁿ with a stack">
        <Prose className="mb-6">
          <p>
            The pumping lemma showed that no DFA recognizes aⁿbⁿ, some a's followed by as many b's. This PDA does: it
            pushes an A for every a, pops one for every b, and accepts only when the bottom marker $ is back on top at
            the end. The code beside it is the same machine, with an array as the stack.
          </p>
        </Prose>
        <AutomatonVisualizer
          label="The PDA reading aabb, step by step"
          shape={MACHINE}
          timeline={ACCEPT}
          code={{ source: SOURCE, lang: "typescript", label: "a-n-b-n.ts" }}
        />
      </LessonSection>

      <LessonSection id="your-turn" step={3} title="Your turn: feed it a string">
        <Prose className="mb-6">
          <p>
            Pick an input and play it. Watch the stack: a PDA rejects when the input runs out with A's still on the
            stack (more a's than b's), or when it gets stuck, with no arrow that fits the next symbol and the top of the
            stack (a b with nothing left to match, or an a after the b's started).
          </p>
        </Prose>
        <YourTurn />
      </LessonSection>

      <LessonSection id="grammars" step={4} title="Grammars and PDAs are the same power">
        <Prose>
          <p>
            A <strong>context-free grammar</strong> describes a language with rules such as S → a S b | ε: a variable
            can be replaced by the right side of one of its rules, wherever it appears. aⁿbⁿ is the language of that
            grammar. Every context-free grammar can be turned into a PDA, and every PDA into a grammar, so they describe
            the same languages: the <strong>context-free languages</strong>.
          </p>
          <p>The grammar-to-PDA direction is a parser. The stack holds the part of the string still to be matched:</p>
        </Prose>
        <FactTable className="mt-6" head={["When", "The PDA does", "Why"]} rows={GRAMMAR_TO_PDA} />
        <Callout kind="tip" className="mt-6">
          A recursive-descent parser is this PDA written by hand: the call stack is the PDA's stack, and each function
          is a variable of the grammar. That is why parsers of JSON, HTML or arithmetic use recursion or an explicit
          stack where a regex is not enough.
        </Callout>
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            The aⁿbⁿ machine never has to guess: at most one arrow fits at any moment, so it is a{" "}
            <strong>deterministic</strong> PDA. Not every language allows that. Even-length palindromes such as abba need
            the machine to push the first half and pop the second, and nothing in the string says where the middle is.
            A PDA guesses it, trying every place at once like an NFA. For finite automata guessing adds nothing, but for
            PDAs it does: some context-free languages have no deterministic PDA.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Machine", "Memory", "Recognizes"]} rows={LADDER} />
        <Callout kind="warn" className="mt-6">
          One stack is still limited: it can match a's with b's, but once the A's are popped they are gone, so it cannot
          then check the c's of aⁿbⁿcⁿ. The pumping lemma for context-free languages proves that no PDA can.
        </Callout>
      </LessonSection>
    </>
  );
}
