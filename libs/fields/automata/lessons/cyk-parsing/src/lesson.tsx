import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { AutomatonVisualizer, FactTable } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { NO_MACHINE, recordParse } from "./timeline";
import { YourTurn } from "./your-turn";

/** Recorded once when the lesson module loads, not on every render. */
const PARSE = recordParse("(())");

const DERIVATION: [string, string, string][] = [
  ["S", "Start from the start variable", "S → ( S ) | S S | ( )"],
  ["( S )", "Replace S by the right side of S → ( S )", "One rule, applied once"],
  ["( ( ) )", "Replace the inner S by ( ), using S → ( )", "No variables left: a string of the language"],
];

const TO_CNF: [string, string][] = [
  ["Start from", "S → ( S ) | S S | ( )"],
  ["Give each terminal its own variable", "L → ( and R → ), so S → L S R | S S | L R"],
  ["Split right sides longer than two", "S → L S R becomes S → L T with a new T → S R"],
  ["In general, also remove ε-rules and unit rules (A → B)", "Not needed for this grammar"],
  ["Result: Chomsky normal form", "S → S S | L R | L T, T → S R, L → (, R → )"],
];

const PARSERS: [string, string, string][] = [
  ["CYK", "O(n³) for a fixed grammar", "Any grammar in Chomsky normal form, ambiguous ones included"],
  ["Earley, GLR", "O(n³) at worst, near linear on most real grammars", "Any context-free grammar, as written"],
  ["LL, LR (recursive descent, yacc)", "O(n)", "Deterministic grammars only: programming languages, JSON"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A <strong>context-free grammar</strong> is a set of rewrite rules. Start from the start variable and keep
            replacing a variable by the right side of one of its rules; when only terminals (real symbols) are left, you
            have a string of the language. The grammar S → ( S ) | S S | ( ) makes every non-empty string of balanced
            brackets:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["String so far", "Step", "Note"]} rows={DERIVATION} />
        <Prose className="mt-6">
          <p>
            Parsing goes the other way: given a string, find out whether the rules can make it, and how. Trying rules at
            random can take forever. The <strong>CYK</strong> algorithm (Cocke, Younger, Kasami) instead works out, for
            every substring, which variables can make it, starting from single symbols and building up.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          CYK is dynamic programming over substrings: a variable can make a long substring only by making its two
          halves, for some way of splitting it, and the table already knows the answer for every shorter piece.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="cnf" step={2} title="First, Chomsky normal form">
        <Prose>
          <p>
            CYK needs every rule to have one of two shapes: A → B C (exactly two variables) or A → a (exactly one
            terminal). Then a substring of one symbol comes from an A → a rule, and a longer one from an A → B C rule
            whose B makes a first part and whose C makes the rest. Every context-free grammar can be rewritten this way
            and still make the same strings (apart from the empty one):
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Step", "Brackets grammar"]} rows={TO_CNF} />
      </LessonSection>

      <LessonSection id="table" step={3} title="Filling the table">
        <Prose className="mb-6">
          <p>
            Each cell sits over the substring it stands for. Its value is the set of variables that can make that
            substring, found by trying every way to split it in two and checking the two cells below for a rule's right
            side. ∅ means no variable can make it.
          </p>
        </Prose>
        <AutomatonVisualizer
          label="CYK filling the table for (()), step by step"
          shape={NO_MACHINE}
          timeline={PARSE}
          code={{ source: SOURCE, lang: "typescript", label: "cyk.ts" }}
        />
      </LessonSection>

      <LessonSection id="your-turn" step={4} title="Your turn: parse a string">
        <Prose className="mb-6">
          <p>
            Pick a string and watch the table fill. In ()() the top cell comes from S → S S; in (() and ())( no split of
            the whole word works, so the top cell has no S and the string is rejected.
          </p>
        </Prose>
        <YourTurn />
      </LessonSection>

      <LessonSection id="using" step={5} title="Using it well">
        <Prose>
          <p>
            A word of n symbols has n(n + 1)/2 cells, and a cell tries up to n − 1 splits, so CYK takes O(n³) steps for a
            fixed grammar. That is fine for a sentence and too slow for a source file of a million characters, so
            compilers use grammars restricted enough for a linear-time parser.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Parser", "Time", "Works on"]} rows={PARSERS} />
        <Callout kind="tip" className="mt-6">
          When a cell gets a variable, remember which split and rule put it there. Following those choices down from S
          in the top cell rebuilds the parse tree. If a cell can get S in two different ways, the grammar is ambiguous:
          the string has two parse trees, which is why natural-language parsers keep every one.
        </Callout>
      </LessonSection>
    </>
  );
}
