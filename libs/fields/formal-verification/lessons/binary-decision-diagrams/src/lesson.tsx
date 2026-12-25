import { Callout, CodeBlock, KeyIdea, LessonSection, Prose, TextLink } from "@cs/design-system";
import { AutomatonVisualizer, TraceVisualizer } from "@cs/visualization";
import { FactTable } from "@cs/formal-verification-shared";
import { pairsDiagram, sizeOf } from "./bdd";
import { MAKE_SOURCE, REACH_SOURCE } from "./source";
import { DOOR_SHAPE, recordRounds, recordShrink, ROUNDS_SHAPE, SWITCHES } from "./timeline";

/** Recorded once when the lesson module loads, not on every render. */
const SHRINK = recordShrink();
const ROUNDS = recordRounds();
const ORDERS = [2, 4, 6, 8].map((pairs) => [String(pairs), String(sizeOf(pairsDiagram(pairs, "together"))), String(sizeOf(pairsDiagram(pairs, "apart")))]);

export default function Lesson() {
  return (
    <>
      <LessonSection id="idea" step={1} title="The idea">
        <Prose>
          <p>
            “All the houses with an even number.” That is one short sentence for half the houses in the world. You did not list them.
            You described them.
          </p>
          <p>
            Model checkers have the same problem. Thirty switches have over a billion combinations, and a list of them fills your
            memory. This <TextLink to="/formal-verification/transition-systems">state explosion</TextLink> looked like the end of the
            road, until people started to store a <em>description</em> of the set in place of its members.
          </p>
          <p>
            Write a state as a row of bits. A set of states is then a yes-or-no question about bits, and a{" "}
            <strong>binary decision diagram</strong> (BDD) is a compact way to write such a question down.
          </p>
        </Prose>
        <KeyIdea className="mt-6">
          Ask for one bit at a time, always in the same order. Leave out questions that do not matter, and never keep the same
          question twice. What is left is often tiny, and there is exactly one such diagram for every set.
        </KeyIdea>
      </LessonSection>

      <LessonSection id="shrink" step={2} title="From a tree to a diagram">
        <Prose className="mb-6">
          <p>
            Start with a complete tree of questions. It is as large as the <TextLink to="/logic/truth-tables">truth table</TextLink>,
            with one path for every row. Then apply two rules until neither fits:
          </p>
        </Prose>
        <AutomatonVisualizer label="A decision tree shrinking to a diagram, step by step" shape={DOOR_SHAPE} timeline={SHRINK} />
        <Callout kind="note" className="mt-6">
          If this reminds you of <TextLink to="/automata/dfa-minimization">making an automaton minimal</TextLink>, you are right. A
          diagram is a machine that reads one bit after the other, and states that behave the same are merged.
        </Callout>
      </LessonSection>

      <LessonSection id="make" step={3} title="Never build the big one">
        <Prose className="mb-6">
          <p>
            Real programs never see the full tree. They build diagrams from small ones, with “and”, “or” and “not”, and create every
            node through one function that keeps both rules:
          </p>
        </Prose>
        <CodeBlock code={MAKE_SOURCE} lang="typescript" label="make-node.ts" />
        <Prose className="mt-6">
          <p>
            Two equal functions now always end up as the same node. So “are these two circuits the same?” is answered by building
            both diagrams and comparing two pointers. Randal Bryant showed in 1986 how to do all this efficiently, and chip makers
            soon used it to compare circuits.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="sets" step={4} title="Exploring without looking at states">
        <Prose className="mb-6">
          <p>
            Now the search. In <TextLink to="/formal-verification/transition-systems">earlier lessons</TextLink> it visited one state
            after the other. Here one round moves <em>every</em> state in the set at the same time. The system is a panel with{" "}
            {SWITCHES} switches:
          </p>
        </Prose>
        <TraceVisualizer
          label="A thousand states explored as decision diagrams, step by step"
          shape={ROUNDS_SHAPE}
          timeline={ROUNDS}
          code={{ source: REACH_SOURCE, lang: "typescript", label: "reachable.ts" }}
          codeBeside
        />
        <Callout kind="tip" className="mt-6">
          This is <strong>symbolic model checking</strong>. A 1990 paper by Burch, Clarke, McMillan, Dill and Hwang had it in the
          title: “Symbolic Model Checking: 10²⁰ States and Beyond”. The model checker SMV and its successor NuSMV are built on it.
        </Callout>
      </LessonSection>

      <LessonSection id="order" step={5} title="The order of the questions">
        <Prose>
          <p>
            Two rows of bits, a and b. Is there a place where both are 1? You can ask for a₁, b₁, a₂, b₂ and so on, and after each
            pair you need to remember nothing but “not yet”. Or you ask for all of a first. Then you have to remember the whole of it
            until b arrives:
          </p>
        </Prose>
        <FactTable className="mt-6" head={["Pairs", "Nodes, pairs together", "Nodes, all a's first"]} rows={ORDERS} />
        <Prose className="mt-6">
          <p>
            The question is the same, and the size is not. Finding the best order is itself a hard problem, so programs start with a
            guess (things that belong together stand together) and swap neighbors while they work. For some functions no order helps.
            The middle bit of a product of two numbers needs a diagram of exponential size in every order.
          </p>
        </Prose>
      </LessonSection>

      <LessonSection id="today" step={6} title="Diagrams or solvers?">
        <FactTable
          head={["", "Decision diagrams", "Bounded model checking"]}
          rows={[
            ["How", "Compute the set of all reachable states", <>Ask a <TextLink key="sat" to="/logic/sat-solving">SAT solver</TextLink> for a bad run of at most k steps</>],
            ["A “no bug” means", "There is none, at any depth", "There is none within k steps"],
            ["Runs out of", "Memory, when a diagram gets large", "Time, when k gets large"],
            ["Best at", "Proving, on systems with regular structure", "Finding bugs that are not deep"],
          ]}
        />
        <Prose className="mt-6">
          <p>
            Bounded model checking came in 1999 and took over much of the work, because SAT solvers became so fast. Newer methods,
            such as IC3, use the solver to prove that there is no bug at any depth. Tools often run several methods side by side, and
            the first answer wins.
          </p>
        </Prose>
      </LessonSection>
    </>
  );
}
