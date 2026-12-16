import { Callout, KeyIdea, LessonSection, Prose, RouteLink } from "@cs/design-system";
import { AutomatonVisualizer, FactTable } from "@cs/automata-shared";
import { NO_MACHINE, SHAPE, recordDecide, recordListing } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const LISTING = recordListing();
const DECIDE = recordDecide("abab");

const TERMS: [string, string, string][] = [
  ["Alphabet Σ", "A finite set of symbols", "{a, b}, {0, 1}, the ASCII characters"],
  ["String", "A finite sequence of symbols from Σ", "abba, 0110, a"],
  ["Length |w|", "How many symbols a string has", "|abba| = 4"],
  ["Empty string ε", "The string with no symbols", "|ε| = 0"],
  ["Σ*", "Every string over Σ, of every length, ε included", "ε, a, b, aa, ab, …"],
  ["Language L", "Any set of strings over Σ: a subset of Σ*", "strings with an even number of a's"],
];

const OPERATIONS: [string, string, string][] = [
  ["Union L ∪ M", "Strings in L or in M", "{a} ∪ {b} = {a, b}"],
  ["Concatenation LM", "A string of L followed by a string of M", "{a, b}{c} = {ac, bc}"],
  ["Star L*", "Any number of strings of L, one after another, including none", "{ab}* = {ε, ab, abab, …}"],
  ["Complement", "Strings over Σ that are not in L", "odd number of a's"],
];

const HIERARCHY: [string, string, string, string][] = [
  ["Type 3: regular", "Finite automaton (DFA, NFA), regular expression", "A fixed amount", "Strings ending in ab"],
  ["Type 2: context-free", "Pushdown automaton, context-free grammar", "A stack", "Balanced parentheses, aⁿbⁿ"],
  ["Type 1: context-sensitive", "Linear-bounded automaton", "A tape as long as the input", "aⁿbⁿcⁿ"],
  ["Type 0: recursively enumerable", "Turing machine", "An unbounded tape", "Programs that halt"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            Before a compiler can run your program, it has to answer a simpler question: is this text a valid program
            at all? Before a form accepts an email address, it asks whether the input looks like one. Questions like
            these all have the same shape: here is a string, is it one of the strings I accept?
          </p>
          <p>
            Formal language theory makes that precise. An <strong>alphabet</strong> Σ is a finite set of symbols. A{" "}
            <strong>string</strong> is a finite sequence of them. A <strong>language</strong> is simply a set of strings:
            the valid programs, the well-formed email addresses, or the strings with an even number of a's. A machine
            that answers "is w in L?" for every string w is said to <strong>recognize</strong> L.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Term", "Meaning", "Example"]} rows={TERMS} />
        <KeyIdea className="mt-6">
          A language is a set of strings, usually infinite. The question every machine in this field answers is
          membership: is this string in the set?
        </KeyIdea>
      </LessonSection>

      <LessonSection id="listing" step={2} title="All the strings, in order">
        <Prose>
          <p>
            Take Σ = {"{a, b}"} and L = the strings with an even number of a's. List Σ* shortest first and mark each
            string. L is the infinite set of strings marked "in".
          </p>
        </Prose>
        <AutomatonVisualizer label="Σ* in order, step by step" shape={NO_MACHINE} timeline={LISTING} />
      </LessonSection>

      <LessonSection id="decide" step={3} title="A machine that decides">
        <Prose>
          <p>
            Listing never ends, so it cannot be how we decide. A machine reads the string instead, once, left to right,
            and keeps only what it needs. For this language, that is one bit: even or odd.
          </p>
        </Prose>
        <AutomatonVisualizer label="Deciding abab, step by step" shape={SHAPE} timeline={DECIDE} />
        <Callout kind="note" className="mt-6">
          The circles are states, the arrows say where each symbol leads, the arrow from nowhere marks where to start,
          and the double ring marks an accepting state. The DFA lesson covers the details.
        </Callout>
      </LessonSection>

      <LessonSection id="operations" step={4} title="Building languages from languages">
        <Prose>
          <p>Languages are sets, so they combine like sets, plus two operations that come from strings. Regular expressions are built from exactly these:</p>
        </Prose>
        <FactTable className="mt-6" head={["Operation", "Meaning", "Example"]} rows={OPERATIONS} />
      </LessonSection>

      <LessonSection id="hierarchy" step={5} title="The Chomsky hierarchy">
        <Prose>
          <p>
            How much must a machine remember to recognize a language? The answer sorts languages into a ladder, named
            after Noam Chomsky, who described it in 1956 through the grammars that generate each kind. Every rung
            contains the ones below it, and each step up is strictly more powerful.
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Class", "Recognized by", "Memory", "Example"]} rows={HIERARCHY} />
        <Prose className="mt-6">
          <p>
            <RouteLink to="/automata/chomsky-hierarchy">The Chomsky hierarchy lesson</RouteLink> climbs the ladder rung by
            rung: the grammar of each level, a language that separates it from the next, and links to every lesson on
            that level.
          </p>
        </Prose>
        <Callout kind="tip" className="mt-6">
          This field climbs the ladder from the bottom. Regular languages come first: DFAs, NFAs, the constructions
          between them and regular expressions, and the pumping lemma that shows where they stop. The Complexity
          field's halting problem lesson is the top rung's famous limit.
        </Callout>
      </LessonSection>
    </>
  );
}
