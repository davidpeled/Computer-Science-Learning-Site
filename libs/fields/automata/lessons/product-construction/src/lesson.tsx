import { Callout, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { AutomatonVisualizer, FactTable } from "@cs/automata-shared";
import { CHECK_SHAPE, ENDS, EVEN, SHAPE } from "./machines";
import { product } from "./product";
import { CHECK_SOURCE, PRODUCT_SOURCE } from "./source";
import { recordCheck, recordProduct, recordRun } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const BUILD = recordProduct();
const RUN_INPUT = "abab";
const RUN = recordRun(RUN_INPUT);
const CHECK = recordCheck();

/** The accepting pairs come from the construction itself, once per way of combining. */
const accepting = (accepts: (a: boolean, b: boolean) => boolean) => product(EVEN, ENDS, accepts).accept.join(", ");
const COMBINE: [string, string, string, string][] = [
  ["Both (∩)", "Both halves accept", accepting((a, b) => a && b), "Even number of a's, and ends in b"],
  ["Either (∪)", "At least one half accepts", accepting((a, b) => a || b), "Even number of a's, or ends in b"],
  ["First but not second", "The first accepts, the second does not", accepting((a, b) => a && !b), "Even number of a's, but does not end in b"],
  ["Exactly one", "The halves disagree", accepting((a, b) => a !== b), "The strings that tell the two machines apart"],
];

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            A password must contain a digit <em>and</em> be free of spaces. You have a machine for each rule, and you want one that
            checks both in a single pass. Reading the input twice is not an option for a machine that only moves forward, so run
            the two side by side, with one finger on each.
          </p>
          <p>
            Now look at your two fingers. Where they go next depends only on where they are and on the symbol, and there are only
            so many places for a pair of fingers to be. That is a <TextLink to="/automata/dfa">DFA</TextLink>, whose states are{" "}
            <strong>pairs</strong> of states. It is called the <strong>product</strong> of the two machines.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          To run two machines at once, build one machine that remembers a pair: where the first is and where the second is.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="build" step={2} title="Watch the pairs get built">
        <Prose className="mb-6">
          <p>
            As in the <TextLink to="/automata/subset-construction">subset construction</TextLink>, start from the start and keep a
            to-do list, so that only pairs the machines can really reach get built:
          </p>
        </Prose>
        <AutomatonVisualizer label="The product construction, step by step" shape={SHAPE} timeline={BUILD} code={{ source: PRODUCT_SOURCE, lang: "typescript", label: "product.ts" }} />
      </LessonSection>

      <LessonSection id="run" step={3} title="Three machines, one input">
        <Prose className="mb-6">
          <p>Give all three the same string. The name of the pair always spells out where the other two are:</p>
        </Prose>
        <AutomatonVisualizer label={`Both machines and their product reading ${RUN_INPUT}, step by step`} shape={SHAPE} timeline={RUN} />
      </LessonSection>

      <LessonSection id="combine" step={4} title="And, or, but not">
        <Prose>
          <p>
            The pairs and the arrows do not depend on what you want to know. Only the choice of accepting pairs does, so the same
            machine answers several questions:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["You want", "A pair accepts when", "Here", "Language"]} rows={COMBINE} />
        <Callout kind="note" className="mt-6">
          This proves that regular languages are <strong>closed</strong> under intersection, union and difference: combine two of
          them and the result is regular again. The last row also compares machines. If no accepting pair can be reached, no string
          tells them apart, so they accept the same language.
        </Callout>
      </LessonSection>

      <LessonSection id="check" step={5} title="Finding a bug with a product">
        <Prose className="mb-6">
          <p>
            Let the first machine be a <em>system</em>, and the second a <em>monitor</em> that watches it and moves to a bad state
            when a rule is broken. A pair with a bad state in it is a way to break the rule. This worker locks a file, and its
            retry has a bug:
          </p>
        </Prose>
        <AutomatonVisualizer label="Searching a worker for a run that locks twice, step by step" shape={CHECK_SHAPE} timeline={CHECK} code={{ source: CHECK_SOURCE, lang: "typescript", label: "find-violation.ts" }} />
        <Callout kind="tip" className="mt-6">
          This is the core of <TextLink to="/formal-verification/transition-systems">model checking</TextLink>. If the search ends without meeting a bad pair, the rule holds on
          every run, including the endless ones, because the search visited every pair a run can ever be in. Testing can never tell
          you that.
        </Callout>
      </LessonSection>

      <LessonSection id="cost" step={6} title="What it costs">
        <Prose>
          <p>
            Machines with <em>n</em> and <em>m</em> states have up to <em>n</em> × <em>m</em> pairs. Two are cheap. But each further
            machine multiplies again: ten parts with ten states each can have 10<sup>10</sup> combinations. This is the{" "}
            <strong>state explosion</strong>, and it is the main obstacle to checking real systems. Building only the reachable
            pairs, as the code here does, is the first defense.
          </p>
          <p>
            In everyday code, the product tells you what two flags or two state machines in one component really are: one machine
            with every combination as a state. Listing the pairs that can be reached is a quick way to find the ones nobody thought
            about, such as “loading” together with “failed”.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
