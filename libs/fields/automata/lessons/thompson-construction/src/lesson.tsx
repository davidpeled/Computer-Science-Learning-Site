import { Callout, KeyIdea, LessonSection, Prose } from "@cs/design-system";
import { AutomatonVisualizer, FactTable } from "@cs/automata-shared";
import { SOURCE } from "./source";
import { SHAPE, recordBuild, recordRun } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const BUILD = recordBuild();
const RUN = recordRun("ab");

const PIECES: [string, string, string][] = [
  ["c (a symbol)", "start → end on c", "2 states, 1 arrow"],
  ["x | y (either)", "new start → both starts, both ends → new end, all ε", "2 states, 4 arrows"],
  ["x* (zero or more)", "new start → x's start or new end; x's end → x's start or new end, all ε", "2 states, 4 arrows"],
  ["xy (one after the other)", "x's end → y's start, ε", "1 arrow"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A regular expression is built from a few operators: a single symbol, a choice (<code>|</code>), a repeat (
            <code>*</code>) and plain sequence. Thompson's construction gives each one a small NFA "piece" with exactly
            one start state and one end state, and a rule for wiring pieces together with ε-arrows.
          </p>
          <p>
            Because every piece has the same shape (one way in, one way out), the rules compose like LEGO: build the
            innermost parts of the regex first, then wrap and connect them, until the whole expression is one piece. Its
            start is the NFA's start state and its end is the only accepting state.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Every regex becomes an NFA of at most twice its length, built by four rules. Since every NFA becomes a DFA,
          every regex describes a regular language.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="rules" step={2} title="The four rules">
        <FactTable head={["Regex", "The piece", "Adds"]} rows={PIECES} />
        <Callout kind="note" className="mt-6">
          Other operators are shorthand for these: <code>x+</code> is <code>xx*</code>, <code>x?</code> is{" "}
          <code>x|ε</code>, and a class like <code>[abc]</code> is <code>a|b|c</code>.
        </Callout>
      </LessonSection>

      <LessonSection id="watch" step={3} title="Watch (a|b)*b get built">
        <Prose>
          <p>(a|b)*b matches every string of a's and b's that ends in b. The highlighted part of the regex is the piece being built.</p>
        </Prose>
        <AutomatonVisualizer
          label="Thompson's construction for (a|b)*b, step by step"
          shape={SHAPE}
          timeline={BUILD}
          code={{ source: SOURCE, lang: "typescript", label: "thompson.ts" }}
        />
      </LessonSection>

      <LessonSection id="run" step={4} title="Run the result">
        <Prose>
          <p>
            The NFA is run the usual way, by following the set of every state it could be in. Most of the work is ε-moves,
            which is why engines often remove ε-arrows or build a DFA from it first.
          </p>
        </Prose>
        <AutomatonVisualizer label="The NFA for (a|b)*b reading ab, step by step" shape={SHAPE} timeline={RUN} />
      </LessonSection>

      <LessonSection id="code" step={5} title="Where it shows up">
        <Prose>
          <p>
            Ken Thompson published this construction in 1968 and used it in the first regex search in an editor. It is
            still the front end of the engines that promise linear time (RE2, Go's <code>regexp</code>, Rust's{" "}
            <code>regex</code>): parse the pattern, build the NFA piece by piece, then simulate it or turn it into a DFA.
            Lexer generators do the same for every token pattern at once, joined by one big union.
          </p>
          <p>
            Backreferences such as <code>(a+)\1</code> have no piece: they need to remember an unbounded string, which no
            finite automaton can. That is why engines that support them fall back to backtracking.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
