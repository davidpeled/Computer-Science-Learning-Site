import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { AutomatonVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/formal-verification-shared";
import { AGAIN_SHAPE, CHECK_SHAPE } from "./machines";
import { SEARCH_SOURCE } from "./source";
import { recordCheck, recordWords } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const WORDS = recordWords();
const CHECK = recordCheck();

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A <TextLink to="/automata/dfa">finite automaton</TextLink> reads a word and answers at the end. A server has no end. Its
            run is an endless word, one letter for each moment, and you still want to know whether it belongs to the good ones.
          </p>
          <p>
            In 1962 Julius Richard Büchi changed one rule: a run is accepted if it visits an accepting state{" "}
            <strong>again and again, without end</strong>. Everything else about the automaton stays the same.
          </p>
          <p>
            That is enough to check any LTL formula on any finite system, with a trick you may know from detective stories. Do not
            try to show that everybody is innocent. Describe the culprit and look for them.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Build an automaton for the runs that <em>break</em> the promise. Run it together with the system. If the pair has an
          accepted run, that run is the bug. If it has none, the promise holds.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="words" step={2} title="Reading a word without an end">
        <Prose className="mb-6">
          <p>We write an endless word as a beginning and a part that repeats. This automaton checks for a's that never stop coming:</p>
        </Prose>
        <AutomatonVisualizer label="A Büchi automaton on two endless words, step by step" shape={AGAIN_SHAPE} timeline={WORDS} />
        <Callout kind="note" className="mt-6">
          In <TextLink to="/formal-verification/temporal-logic">temporal logic</TextLink> this is <code>G F a</code>. Every LTL formula
          can be turned into a Büchi automaton that accepts exactly the runs on which it is true.
        </Callout>
      </LessonSection>

      <LessonSection id="check" step={3} title="Looking for a broken promise">
        <Prose className="mb-6">
          <p>
            The promise is <code>G (open → F served)</code>. On the left is a client, and under it the automaton for the opposite. On
            the right both run together, as in the <TextLink to="/automata/product-construction">product construction</TextLink>. The
            automaton reads the states the client moves to:
          </p>
        </Prose>
        <AutomatonVisualizer
          label="A client checked against its promise with a Büchi automaton, step by step"
          shape={CHECK_SHAPE}
          timeline={CHECK}
          code={{ source: SEARCH_SOURCE, lang: "typescript", label: "find-broken-run.ts" }}
        />
        <Callout kind="tip" className="mt-6">
          What to do about it is up to you. Give up after three failures and call that an answer, and the circle is gone. Or say what
          you assume, “a request does not fail for ever”, and check <code>assumption → promise</code> instead.
        </Callout>
      </LessonSection>

      <LessonSection id="opposite" step={4} title="Why the opposite?">
        <Prose>
          <p>
            Could you build an automaton for the promise itself and check that it accepts every run of the system? You could, but
            “every” is the hard question. “Is there one?” is a search. Turning an automaton into one for the opposite can also make
            it far larger, while for a formula it costs nothing: put a “not” in front, and translate that.
          </p>
        </Prose>
        <FactTable
          className="mt-6"
          head={["Step", "What you do", "Size"]}
          rows={[
            ["1", "Write the promise as an LTL formula", "Small"],
            ["2", "Turn its negation into a Büchi automaton", "Up to exponential in the formula, usually a few states"],
            ["3", "Run it together with the system", "States of the system × states of the automaton"],
            ["4", "Search for a circle through an accepting pair", "Linear in the result"],
          ]}
        />
        <Prose className="mt-6">
          <p>
            Moshe Vardi and Pierre Wolper described this method in 1986, and the model checker SPIN is built on it. Our search looks
            for a circle from each accepting pair separately. SPIN uses a <strong>nested depth-first search</strong>, which gets by
            with visiting every pair at most twice. It also builds the pairs while searching, so it can find a bug before it has seen
            the whole system.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="guess" step={5} title="The guess matters">
        <Prose>
          <p>
            For ordinary automata, guessing is a convenience: the{" "}
            <TextLink to="/automata/subset-construction">subset construction</TextLink> removes it. For Büchi automata it is not. “From
            some moment on, only a's” (<code>F G a</code>) needs an automaton that guesses when that moment has come. No Büchi
            automaton without guessing can do it: it would have to accept while a's keep coming and be ready for a b at any time, and
            a word with a rare b here and there would fool it.
          </p>
          <p>
            There are other rules for accepting, such as Rabin's and the parity condition, with which guessing can be removed. They
            are used where an automaton has to be played as a strategy, for example to build a controller that keeps a promise.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
